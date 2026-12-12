const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// Önbellek ayarları
const CACHE_TTL = 5 * 60 * 1000;
const DETAILS_TTL = 10 * 60 * 1000;
const IMAGES_TTL = 30 * 60 * 1000;
const SEARCH_TTL = 60 * 1000;

const MAX_CACHE_SIZE = 150;

// API önbelleği
const apiCache = new Map();

// Devam eden API istekleri
const pendingRequests = new Map();

// Eşdeğer API adreslerini standart hale getir
function getCacheKey(endpoint) {
  const url = new URL(endpoint, 'https://cinemelia.local');

  url.searchParams.sort();

  return url.pathname + url.search;
}

// Süresi dolan önbellek verilerini temizle
function cleanCache() {
  const now = Date.now();

  for (const [key, value] of apiCache) {
    if (value.expiresAt <= now) {
      apiCache.delete(key);
    }
  }

  while (apiCache.size > MAX_CACHE_SIZE) {
    const oldestKey = apiCache.keys().next().value;
    apiCache.delete(oldestKey);
  }
}

// API isteği ve önbellekleme sistemi
async function fetchWithCache(endpoint, options = {}) {

  const {
    ttl = CACHE_TTL,
    signal,
    errorMessage = 'Filmler yüklenemedi.'
  } = options;

  signal?.throwIfAborted();

  const cacheKey = getCacheKey(endpoint);

  cleanCache();

  // Önbellekte veri varsa tekrar API isteği gönderme
  const cached = apiCache.get(cacheKey);

  if (cached) {
    return cached.data;
  }

  // Aynı API isteği devam ediyorsa mevcut isteği kullan
  if (!signal && pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  async function request() {

    const response = await fetch(endpoint, { signal });

    if (!response.ok) {
      throw new Error(errorMessage);
    }

    const data = await response.json();

    signal?.throwIfAborted();

    // Başarılı sonucu önbelleğe kaydet
    apiCache.set(cacheKey, {
      data,
      expiresAt: Date.now() + ttl
    });

    cleanCache();

    return data;
  }

  // İptal edilebilir arama isteklerini bağımsız yürüt
  if (signal) {
    return request();
  }

  const promise = request();

  pendingRequests.set(cacheKey, promise);

  try {
    return await promise;
  } finally {
    pendingRequests.delete(cacheKey);
  }
}

// Popüler filmler
export async function getPopularMovies() {

  const data = await fetchWithCache(
    '/api/movies/popular?language=tr-TR&page=1'
  );

  return data.results || [];
}

// En uygun yatay film görselini seç
async function getBestBackdrop(movieId, fallback) {

  try {

    const data = await fetchWithCache(
      `/api/movies/${movieId}/images`,
      { ttl: IMAGES_TTL }
    );

    const backdrops = (data.backdrops || [])

      .filter(image =>
        Math.abs(image.aspect_ratio - 16 / 9) < 0.15
      )

      .sort((a, b) =>
        Number(b.width >= 1920) -
        Number(a.width >= 1920) ||

        Number(b.iso_639_1 === null) -
        Number(a.iso_639_1 === null) ||

        b.vote_average - a.vote_average ||

        b.vote_count - a.vote_count ||

        b.width - a.width
      );

    return backdrops[0]?.file_path || fallback;

  } catch {

    return fallback;

  }
}

// Haftanın trend filmleri
export async function getWeeklyTrendingMovies() {

  const data = await fetchWithCache(
    '/api/movies/trending?language=tr-TR',
    {
      errorMessage: 'Trend filmler yüklenemedi.'
    }
  );

  const movies = (data.results || [])
    .filter(movie => movie.backdrop_path)
    .slice(0, 5);

  return Promise.all(
    movies.map(async movie => ({
      ...movie,

      backdrop_path: await getBestBackdrop(
        movie.id,
        movie.backdrop_path
      )
    }))
  );
}

// Film posterleri
export function getPosterUrl(path, size = 'w500') {

  return path
    ? `${IMAGE_BASE_URL}/${size}${path}`
    : null;
}

// Film arka plan görselleri
export function getBackdropUrl(path) {

  if (!path) return null;

  // Ekran çözünürlüğünü kontrol et
  const screenWidth =
    typeof window !== 'undefined'
      ? window.innerWidth * (window.devicePixelRatio || 1)
      : 1920;

  let size = 'original';

  if (screenWidth <= 780) {
    size = 'w780';
  } else if (screenWidth <= 1280) {
    size = 'w1280';
  }

  return `${IMAGE_BASE_URL}/${size}${path}`;
}

// Film listelerini getir
async function fetchMovieList(endpoint) {

  const data = await fetchWithCache(endpoint);

  return data.results || [];
}

// Vizyondaki filmler
export function getNowPlayingMovies() {

  return fetchMovieList(
    '/api/movies/now_playing?language=tr-TR&region=TR&page=1'
  );
}

// Yakında vizyona girecek filmler
export function getUpcomingMovies() {

  return fetchMovieList(
    '/api/movies/upcoming?language=tr-TR&region=TR&page=1'
  );
}

// En iyi filmler
export function getTopRatedMovies() {

  return fetchMovieList(
    '/api/movies/top_rated?language=tr-TR&page=1'
  );
}

// Kategorilere göre filmler
export function getMoviesByGenre(genreId) {

  return fetchMovieList(
    `/api/movies/discover?language=tr-TR&sort_by=popularity.desc&with_genres=${encodeURIComponent(genreId)}&include_adult=false&page=1`
  );
}

// Genel film önerileri
export function getSuggestedMovies() {

  return fetchMovieList(
    '/api/movies/discover?language=tr-TR&sort_by=popularity.desc&vote_average.gte=7&vote_count.gte=500&include_adult=false&page=1'
  );
}

// Film kategorileri
const sectionEndpoints = {

  'now-playing': 'now_playing?region=TR',

  'upcoming': 'upcoming?region=TR',

  'discover': 'popular?',

  'top-rated': 'top_rated?',

  'categories':
    'discover?with_genres=878&sort_by=popularity.desc',

  'action':
    'discover?with_genres=28%7C12&sort_by=popularity.desc',

  'comedy':
    'discover?with_genres=35&sort_by=popularity.desc',

  'horror':
    'discover?with_genres=27%7C53&sort_by=popularity.desc',

  'recommendations':
    'discover?sort_by=popularity.desc&vote_average.gte=7&vote_count.gte=500'

};

// Film kategorisi ve sayfa verileri
export async function getMovieSectionPage(
  sectionId,
  page = 1
) {

  const endpoint = sectionEndpoints[sectionId];

  if (!endpoint) {
    throw new Error('Film kategorisi bulunamadı.');
  }

  const [path, query] = endpoint.split('?');

  const params = new URLSearchParams(query);

  params.set('language', 'tr-TR');
  params.set('page', String(page));

  if (path === 'discover') {
    params.set('include_adult', 'false');
  }

  return fetchWithCache(
    `/api/movies/${path}?${params.toString()}`
  );
}

// Film detayları
export async function getMovieDetails(movieId) {

  return fetchWithCache(
    `/api/movies/${movieId}?language=tr-TR&include_video_language=tr,en&append_to_response=credits,videos,recommendations,watch/providers`,
    {
      ttl: DETAILS_TTL,
      errorMessage: 'Film detayları yüklenemedi.'
    }
  );
}

// Film arama sistemi
export async function searchMovies(
  query,
  page = 1,
  signal
) {

  const searchQuery = query.trim();

  if (!searchQuery) {

    return {
      results: [],
      total_pages: 0,
      total_results: 0
    };

  }

  const params = new URLSearchParams({
    query: searchQuery,
    language: 'tr-TR',
    include_adult: 'false',
    page: String(page)
  });

  return fetchWithCache(
    `/api/movies/search?${params.toString()}`,
    {
      ttl: SEARCH_TTL,
      signal,
      errorMessage: 'Arama sonuçları yüklenemedi.'
    }
  );
}