import { useState, useEffect, useCallback } from 'react';
import { ChevronRight, ArrowLeft } from 'lucide-react';

import MeliaAI from './components/MeliaAI';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MovieCard from './components/MovieCard';
import MovieDetails from './pages/MovieDetails';
import Footer from './components/Footer';

import {
  getWeeklyTrendingMovies,
  getMovieSectionPage,
  searchMovies
} from './services/tmdb';

import './App.css';

const movieSections = [
  { id: 'now-playing', title: 'Vizyondaki Filmler' },
  { id: 'upcoming', title: 'Yakında Vizyonda' },
  { id: 'discover', title: 'Popüler Filmler' },
  { id: 'top-rated', title: 'En İyi Filmler' },
  { id: 'categories', title: 'Bilim Kurgu' },
  { id: 'action', title: 'Aksiyon ve Macera' },
  { id: 'comedy', title: 'Komedi' },
  { id: 'horror', title: 'Korku ve Gerilim' },
  { id: 'recommendations', title: 'Film Önerileri' }
];

// Tekrarlanan filmleri engelle
function uniqueMovies(movies) {
  return [
    ...new Map(
      movies.map(movie => [movie.id, movie])
    ).values()
  ];
}

// Arama adresini çözümle
function getSearchQuery(hash) {
  if (!hash.startsWith('#search/')) return null;

  const value = hash.slice('#search/'.length);

  try {
    return decodeURIComponent(value).trim();
  } catch {
    return value.trim();
  }
}

// Arşiv veya arama verilerini getir
function getArchivePage(sectionId, searchQuery, page, signal) {
  return searchQuery !== null
    ? searchMovies(searchQuery, page, signal)
    : getMovieSectionPage(sectionId, page);
}

// Film arşivi ve arama sonuçları sayfası
function MovieArchive({
  section,
  favorites,
  toggleFavorite,
  searchQuery = null
}) {

  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isSearchPage = searchQuery !== null;

  // Film sonuçlarını yükle
  useEffect(() => {

    let cancelled = false;
    const controller = new AbortController();

    async function loadArchive() {

      try {

        const first = await getArchivePage(
          section.id,
          searchQuery,
          1,
          controller.signal
        );

        const total = Math.min(
          first.total_pages || 0,
          500
        );

        // Arşivde 3, aramada 1 sayfa yükle
        const lastPage = Math.min(
          isSearchPage ? 1 : 3,
          total
        );

        const requests = [];

        for (let i = 2; i <= lastPage; i++) {
          requests.push(
            getMovieSectionPage(section.id, i)
          );
        }

        const extraPages = await Promise.all(requests);

        const allMovies = uniqueMovies([
          ...(first.results || []),
          ...extraPages.flatMap(data => data.results || [])
        ]);

        if (!cancelled) {

          setMovies(allMovies);
          setPage(Math.max(1, lastPage));
          setTotalPages(total);
          setTotalResults(first.total_results || 0);

        }

      } catch (err) {

        if (!cancelled) {
          setError(err.message);
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    }

    loadArchive();

    return () => {
      cancelled = true;
      controller.abort();
    };

  }, [section.id, searchQuery, isSearchPage]);

  // Daha fazla film yükle
  async function loadMore() {

    if (loading || page >= totalPages) return;

    setLoading(true);
    setError('');

    try {

      const data = await getArchivePage(
        section.id,
        searchQuery,
        page + 1
      );

      setMovies(previous =>
        uniqueMovies([
          ...previous,
          ...(data.results || [])
        ])
      );

      setPage(previous => previous + 1);

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }

  }

  return (
    <section className="placeholder-section">

      <a
        href={isSearchPage ? '#home' : `#${section.id}`}
        className="section-back"
      >
        <ArrowLeft size={18} />
        Ana Sayfaya Dön
      </a>

      <h2>
        {isSearchPage
          ? `Arama Sonuçları: "${searchQuery}"`
          : section.title}
      </h2>

      <p className="archive-count">

        {isSearchPage
          ? loading && page === 0
            ? 'Filmler aranıyor...'
            : `${totalResults} sonuç bulundu · ${movies.length} film gösteriliyor`
          : `${movies.length} film gösteriliyor`}

      </p>

      <div className="movie-grid">

        {movies.map(movie => (

          <MovieCard
            key={movie.id}
            movie={movie}
            isFavorite={favorites.some(
              film => film.id === movie.id
            )}
            onToggleFavorite={toggleFavorite}
          />

        ))}

      </div>

      {error && (

        <p className="favorites-empty">
          {error}
        </p>

      )}

      {loading && (

        <p className="favorites-empty">
          Filmler yükleniyor...
        </p>

      )}

      {!loading && !error && movies.length === 0 && (

        <p className="favorites-empty">

          {isSearchPage
            ? 'Aradığın film bulunamadı.'
            : 'Film bulunamadı.'}

        </p>

      )}

      {page < totalPages && (

        <div className="archive-more">

          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
          >

            {loading
              ? 'Yükleniyor...'
              : 'Daha Fazla Göster'}

          </button>

        </div>

      )}

    </section>
  );

}

// Ana uygulama
function App() {

  const [isMeliaOpen, setIsMeliaOpen] = useState(false);

  const [search, setSearch] = useState(
    () => getSearchQuery(window.location.hash) || ''
  );

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sections, setSections] = useState({});

  const [currentHash, setCurrentHash] = useState(
    window.location.hash
  );

  const activeSection = movieSections.find(
    section => currentHash === `#list/${section.id}`
  );

  // Sayfa kontrolleri
  const isFavoritesPage = currentHash === '#favorites';

  const activeMovieId =
    currentHash.match(/^#movie\/(\d+)$/)?.[1];

  const searchQuery = getSearchQuery(currentHash);

  const isSearchPage = searchQuery !== null;

  // Ana sayfa kontrolü
  const isHomePage =
    !activeMovieId &&
    !activeSection &&
    !isFavoritesPage &&
    !isSearchPage;

  // Ana sayfanın ziyaret edilip edilmediğini kontrol et
  const [hasVisitedHome, setHasVisitedHome] =
    useState(isHomePage);

  useEffect(() => {

    if (isHomePage) {
      setHasVisitedHome(true);
    }

  }, [isHomePage]);

  // Sayfa geçişlerini kontrol et
  useEffect(() => {

    const handleHashChange = () => {

      const hash = window.location.hash;

      setCurrentHash(hash);

      const query = getSearchQuery(hash);

      if (query !== null) {
        setSearch(query);
      }

    };

    window.addEventListener(
      'hashchange',
      handleHashChange
    );

    return () => {

      window.removeEventListener(
        'hashchange',
        handleHashChange
      );

    };

  }, []);

  // Sayfa geçişlerinde kaydırma
  useEffect(() => {

    if (
      activeMovieId ||
      activeSection ||
      isFavoritesPage ||
      isSearchPage ||
      currentHash === '#home' ||
      !currentHash
    ) {

      window.scrollTo(0, 0);

    } else {

      document
        .getElementById(currentHash.slice(1))
        ?.scrollIntoView();

    }

  }, [
    currentHash,
    activeSection,
    isFavoritesPage,
    activeMovieId,
    isSearchPage
  ]);

  // Favorileri hafızadan yükle
  const [favorites, setFavorites] = useState(() => {

    try {

      const saved = JSON.parse(
        localStorage.getItem('cinemelia-favorites') || '[]'
      );

      return Array.isArray(saved) ? saved : [];

    } catch {

      return [];

    }

  });

  // Favorileri kaydet
  useEffect(() => {

    try {

      localStorage.setItem(
        'cinemelia-favorites',
        JSON.stringify(favorites)
      );

    } catch (err) {

      console.error(err);

    }

  }, [favorites]);

  // Favorilere ekle veya çıkar
  const toggleFavorite = useCallback((movie) => {

    setFavorites(previous =>
      previous.some(film => film.id === movie.id)
        ? previous.filter(film => film.id !== movie.id)
        : [...previous, movie]
    );

  }, []);

  // Film vitrinini yükle
  useEffect(() => {

    if (!hasVisitedHome) return;

    let cancelled = false;

    async function loadMovies() {

      try {

        const data = await getWeeklyTrendingMovies();

        if (!cancelled) {
          setMovies(data);
        }

      } catch (err) {

        if (!cancelled) {
          setError(err.message);
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    }

    loadMovies();

    return () => {
      cancelled = true;
    };

  }, [hasVisitedHome]);

  // Ana sayfadaki film listelerini yükle
  useEffect(() => {

    if (!hasVisitedHome) return;

    let cancelled = false;

    async function loadSection(section) {

      try {

        const data = await getMovieSectionPage(section.id);

        if (!cancelled) {

          setSections(previous => ({
            ...previous,
            [section.id]: {
              movies: (data.results || []).slice(0, 16),
              error: ''
            }
          }));

        }

      } catch (err) {

        if (!cancelled) {

          setSections(previous => ({
            ...previous,
            [section.id]: {
              movies: [],
              error: err.message
            }
          }));

        }

      }

    }

    movieSections.forEach(loadSection);

    return () => {
      cancelled = true;
    };

  }, [hasVisitedHome]);

  return (
    <div className="app">

      {/* Navigasyon menüsü */}
      <Navbar
        search={search}
        onSearchChange={setSearch}
        onOpenAI={() => setIsMeliaOpen(true)}
      />

      <main>

        {/* Film detay sayfası */}
        {activeMovieId ? (

          <MovieDetails
            key={activeMovieId}
            movieId={activeMovieId}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
          />

        ) : isSearchPage ? (

          /* Arama sonuçları sayfası */

          <MovieArchive
            key={currentHash}
            section={{
              id: 'search',
              title: 'Arama Sonuçları'
            }}
            searchQuery={searchQuery}
            favorites={favorites}
            toggleFavorite={toggleFavorite}
          />

        ) : isFavoritesPage ? (

          /* Favoriler sayfası */

          <section
            id="favorites"
            className="placeholder-section"
          >

            <a href="#home" className="section-back">
              <ArrowLeft size={18} />
              Ana Sayfaya Dön
            </a>

            <h2>
              Favorilerim ({favorites.length})
            </h2>

            <p className="archive-count">
              Sevdiğin filmler, tek bir yerde.
            </p>

            {favorites.length === 0 ? (

              <p className="favorites-empty">
                Henüz favorilerine film eklemedin.
              </p>

            ) : (

              <div className="movie-grid">

                {favorites.map(movie => (

                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    isFavorite={true}
                    onToggleFavorite={toggleFavorite}
                  />

                ))}

              </div>

            )}

          </section>

        ) : activeSection ? (

          /* Film arşivi */

          <MovieArchive
            key={activeSection.id}
            section={activeSection}
            favorites={favorites}
            toggleFavorite={toggleFavorite}
          />

        ) : (

          <>

            {/* Ana sayfa film vitrini */}

            {loading ? (

              <p style={{ padding: '40px' }}>
                Filmler yükleniyor...
              </p>

            ) : error ? (

              <p style={{
                padding: '40px',
                color: '#E50914'
              }}>
                {error}
              </p>

            ) : movies.length > 0 ? (

              <Hero
                movies={movies}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
              />

            ) : (

              <p style={{ padding: '40px' }}>
                Gösterilecek film bulunamadı.
              </p>

            )}

            {/* Ana sayfadaki film bölümleri */}

            {movieSections.map(section => (

              <section
                key={section.id}
                id={section.id}
                className="placeholder-section"
              >

                <h2>

                  <a
                    href={`#list/${section.id}`}
                    className="section-title-link"
                    aria-label={`${section.title} - Tümünü Gör`}
                  >

                    <span>{section.title}</span>

                    <ChevronRight
                      size={20}
                      aria-hidden="true"
                    />

                  </a>

                </h2>

                {!sections[section.id] ? (

                  <p className="favorites-empty">
                    Filmler yükleniyor...
                  </p>

                ) : sections[section.id].error ? (

                  <p className="favorites-empty">
                    {sections[section.id].error}
                  </p>

                ) : sections[section.id].movies.length === 0 ? (

                  <p className="favorites-empty">
                    Film bulunamadı.
                  </p>

                ) : (

                  <div className="movie-grid">

                    {sections[section.id].movies.map(movie => (

                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        isFavorite={favorites.some(
                          film => film.id === movie.id
                        )}
                        onToggleFavorite={toggleFavorite}
                      />

                    ))}

                  </div>

                )}

              </section>

            ))}

          </>

        )}

      </main>

      {/* Footer */}
      <Footer />

      {/* Yapay zekâ asistanı */}
      <MeliaAI
        isOpen={isMeliaOpen}
        onClose={() => setIsMeliaOpen(false)}
      />

    </div>
  );

}

export default App;