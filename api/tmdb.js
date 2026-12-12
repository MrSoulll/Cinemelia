const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export default async function handler(req, res) {

  res.setHeader('Cache-Control', 'no-store');

  // Sadece GET isteklerine izin ver
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');

    return res.status(405).json({
      error: 'Geçersiz istek yöntemi.'
    });
  }

  // API anahtarını sunucu ortamından al
  const token = process.env.TMDB_ACCESS_TOKEN;

  if (!token) {
    return res.status(500).json({
      error: 'API yapılandırması eksik.'
    });
  }

  const {
    movieRoute,
    language,
    region,
    page,
    query,
    with_genres,
    'vote_average.gte': minRating,
    'vote_count.gte': minVotes
  } = req.query;

  // İzin verilen film adresleri
  const endpoints = {
    popular: '/movie/popular',
    trending: '/trending/movie/week',
    now_playing: '/movie/now_playing',
    upcoming: '/movie/upcoming',
    top_rated: '/movie/top_rated',
    discover: '/discover/movie',
    search: '/search/movie'
  };

  let endpoint;

  if (typeof movieRoute !== 'string') {
    return res.status(400).json({
      error: 'Geçersiz API adresi.'
    });
  }

  if (Object.hasOwn(endpoints, movieRoute)) {

    endpoint = endpoints[movieRoute];

  } else if (/^\d{1,12}$/.test(movieRoute)) {

    endpoint = `/movie/${movieRoute}`;

  } else if (/^\d{1,12}\/images$/.test(movieRoute)) {

    endpoint = `/movie/${movieRoute}`;

  } else {

    return res.status(404).json({
      error: 'API adresi bulunamadı.'
    });

  }

  const params = new URLSearchParams();

  if (!movieRoute.endsWith('/images')) {
    params.set('language', language === 'en-US' ? 'en-US' : 'tr-TR');
  }

  // Sayfa numarasını kontrol et
  if (page !== undefined) {

    const pageNumber = Number(page);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      pageNumber > 500
    ) {
      return res.status(400).json({
        error: 'Geçersiz sayfa numarası.'
      });
    }

    params.set('page', String(pageNumber));
  }

  if (region === 'TR') {
    params.set('region', 'TR');
  }

  // Film arama sistemi
  if (movieRoute === 'search') {

    if (
      typeof query !== 'string' ||
      !query.trim() ||
      query.length > 200
    ) {
      return res.status(400).json({
        error: 'Geçersiz arama metni.'
      });
    }

    params.set('query', query.trim());
    params.set('include_adult', 'false');
  }

  // Film kategorileri ve önerileri
  if (movieRoute === 'discover') {

    params.set('sort_by', 'popularity.desc');
    params.set('include_adult', 'false');

    if (
      typeof with_genres === 'string' &&
      /^\d{1,6}([|,]\d{1,6}){0,9}$/.test(with_genres)
    ) {
      params.set('with_genres', with_genres);
    }

    if (minRating === '7') {
      params.set('vote_average.gte', '7');
    }

    if (minVotes === '500') {
      params.set('vote_count.gte', '500');
    }
  }

  // Film detayları
  if (/^\d{1,12}$/.test(movieRoute)) {

    params.set('include_video_language', 'tr,en');

    params.set(
      'append_to_response',
      'credits,videos,recommendations,watch/providers'
    );
  }

  try {

    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);

    url.search = params.toString();

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      return res.status(response.status).json({
        error: 'Film verileri yüklenemedi.'
      });
    }

    const data = await response.json();

    // Sunucu tarafında önbellekleme
    if (movieRoute !== 'search') {
      res.setHeader(
        'Cache-Control',
        'public, max-age=0, s-maxage=300, stale-while-revalidate=60'
      );
    }

    return res.status(200).json(data);

  } catch {

    return res.status(502).json({
      error: 'TMDB bağlantısı kurulamadı.'
    });

  }
}