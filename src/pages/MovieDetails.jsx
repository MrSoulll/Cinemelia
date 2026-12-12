import { useEffect, useState, useRef } from 'react';
import MovieCard from '../components/MovieCard';
import {
  ArrowLeft,
  Star,
  Clock,
  CalendarDays,
  Heart,
  Play,
  X
} from 'lucide-react';

import {
  getMovieDetails,
  getPosterUrl,
  getBackdropUrl
} from '../services/tmdb';

import './MovieDetails.css';

function MovieDetails({
  movieId,
  favorites = [],
  onToggleFavorite
}) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTrailer, setShowTrailer] = useState(false);

  const trailerDialog = useRef(null);

  // Film bilgilerini API üzerinden al
  useEffect(() => {
    let cancelled = false;

    async function loadMovie() {
      try {
        setLoading(true);
        setError('');

        const data = await getMovieDetails(movieId);

        if (!cancelled) {
          setMovie(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError('Film detayları yüklenemedi.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMovie();

    return () => {
      cancelled = true;
    };
  }, [movieId]);

  if (loading) {
    return (
      <div className="details-status">
        Film bilgileri yükleniyor...
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="details-status">
        {error || 'Film bulunamadı.'}
        <a href="#home">Ana Sayfaya Dön</a>
      </div>
    );
  }

  const isFavorite = favorites.some(
    film => film.id === movie.id
  );

  const backdrop = getBackdropUrl(movie.backdrop_path);
  const poster = getPosterUrl(movie.poster_path);

  // Yönetmen bilgisi
  const directors = (movie.credits?.crew || []).filter(
    person => person.job === 'Director'
  );

  // Oyuncu kadrosu
  const cast = (movie.credits?.cast || []).slice(0, 12);
  // Benzer film önerileri
const recommendations = (movie.recommendations?.results || [])
  .filter(film => film.id !== movie.id)
  .slice(0, 8);

  // Türkiye'deki dijital yayın platformları
  const providers = movie['watch/providers']?.results?.TR;

  const providerGroups = [
    {
      title: 'Abonelik ile izle',
      items: providers?.flatrate
    },
    {
      title: 'Ücretsiz izle',
      items: providers?.free
    },
    {
      title: 'Reklamlı izle',
      items: providers?.ads
    },
    {
      title: 'Kirala',
      items: providers?.rent
    },
    {
      title: 'Satın al',
      items: providers?.buy
    }
  ].filter(group => group.items?.length > 0);

  // Dijital platformların resmi siteleri
  const providerLinks = {
    8: 'https://www.netflix.com/',
    337: 'https://www.disneyplus.com/',
    119: 'https://www.primevideo.com/',
    350: 'https://tv.apple.com/',
    2: 'https://tv.apple.com/',
    3: 'https://play.google.com/store/movies'
  };

  // Film fragmanları
  const trailers = (movie.videos?.results || []).filter(
    video =>
      video.site === 'YouTube' &&
      video.type === 'Trailer' &&
      video.key
  );

  const trailer =
    trailers.find(
      video => video.iso_639_1 === 'tr' && video.official
    ) ||
    trailers.find(video => video.iso_639_1 === 'tr') ||
    trailers.find(video => video.official) ||
    trailers[0];

  return (
    <div className="movie-details">

      {/* Film vitrini */}
      <section className="details-hero">

        <div
          className="details-backdrop"
          style={{
            backgroundImage: backdrop
              ? `url(${backdrop})`
              : 'none'
          }}
        />

        <div className="details-overlay" />

        <div className="details-container">

          {/* Ana sayfaya dönüş */}
          <a href="#home" className="details-back">
            <ArrowLeft size={19} />
            Ana Sayfaya Dön
          </a>

          <div className="details-content">

            {/* Film afişi */}
            <div className="details-poster">
              {poster ? (
                <img
                  src={poster}
                  alt={movie.original_title || movie.title}
                />
              ) : (
                <span>Afiş bulunamadı</span>
              )}
            </div>

            {/* Film bilgileri */}
            <div className="details-information">

              <span className="details-label">
                FİLM DETAYLARI
              </span>

              <h1>
                {movie.original_title || movie.title}
              </h1>

              <div className="details-meta">

                <span className="details-rating">
                  <Star size={19} fill="currentColor" />
                  {movie.vote_average?.toFixed(1)}
                </span>

                <span>
                  <CalendarDays size={18} />
                  {movie.release_date?.slice(0, 4) ||
                    'Bilinmiyor'}
                </span>

                <span>
                  <Clock size={18} />
                  {movie.runtime
                    ? `${movie.runtime} dk`
                    : 'Bilinmiyor'}
                </span>

              </div>

              {/* Film kategorileri */}
              <div className="details-genres">
                {movie.genres?.map(genre => (
                  <span key={genre.id}>
                    {genre.name}
                  </span>
                ))}
              </div>

              {/* Yönetmen bilgisi */}
              {directors.length > 0 && (
                <div className="details-director">
                  <span>Yönetmen</span>

                  <strong>
                    {directors
                      .map(person => person.name)
                      .join(', ')}
                  </strong>
                </div>
              )}

              {/* Film konusu */}
              <div className="details-overview">
                <h2>Film Konusu</h2>

                <p>
                  {movie.overview ||
                    'Bu film için açıklama bulunmuyor.'}
                </p>
              </div>

              {/* Fragman izleme butonu */}
              {trailer && (
                <>
                  <button
                    type="button"
                    className="details-trailer"
                    onClick={() => {
                      trailerDialog.current?.showModal();
                      setShowTrailer(true);
                    }}
                  >
                    <Play size={20} fill="currentColor" />
                    Fragmanı İzle
                  </button>

                  <dialog
                    ref={trailerDialog}
                    className="trailer-modal"
                    onClose={() => setShowTrailer(false)}
                    aria-label="Film fragmanı"
                  >

                    <div className="trailer-modal-header">
                      <h2>
                        {movie.original_title || movie.title}
                        {' - Fragman'}
                      </h2>

                      <button
                        type="button"
                        className="trailer-close"
                        aria-label="Fragmanı kapat"
                        onClick={() =>
                          trailerDialog.current?.close()
                        }
                      >
                        <X size={24} />
                      </button>
                    </div>

                    <div className="trailer-video">
                      {showTrailer && (
                                          <iframe
                    src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`}
                    title="Film fragmanı"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                      )}
                    </div>

                    <a
                      href={`https://www.youtube.com/watch?v=${trailer.key}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="trailer-external"
                    >
                      Video açılmıyorsa YouTube'da izle
                    </a>

                  </dialog>
                </>
              )}

              {/* Favori butonu */}
              <button
                type="button"
                className={`details-favorite ${
                  isFavorite ? 'is-favorite' : ''
                }`}
                aria-pressed={isFavorite}
                onClick={() => onToggleFavorite(movie)}
              >
                <Heart
                  size={20}
                  fill={
                    isFavorite ? 'currentColor' : 'none'
                  }
                />

                {isFavorite
                  ? 'Favorilerden Çıkar'
                  : 'Favorilere Ekle'}
              </button>

            </div>
          </div>
        </div>

      </section>

      {/* Dijital yayın platformları */}
      <section className="details-providers">

        <div className="providers-header">
          <h2>Nereden İzleyebilirim?</h2>
        </div>

        {/* Platform grupları */}
        <div className="providers-groups">

          {providerGroups.length > 0 ? (

            providerGroups.map(group => (
              <div
                className="provider-group"
                key={group.title}
              >

                <h3>{group.title}</h3>

                <div className="provider-list">

                  {group.items.map(provider => (
                    <a
                      key={provider.provider_id}
                      className="provider-card"
                      href={
                        providerLinks[provider.provider_id] ||
                        providers?.link ||
                        `https://www.themoviedb.org/movie/${movie.id}/watch`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      title={provider.provider_name}
                    >

                      {/* Yuvarlak ve yakınlaştırılmış logo */}
                      {provider.logo_path && (
                        <div className="provider-logo">
                                                      <img
                              src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                              alt={provider.provider_name}
                              loading="lazy"
                              decoding="async"
                            />
                        </div>
                      )}

                      <span>
                        {provider.provider_name}
                      </span>

                    </a>
                  ))}

                </div>
              </div>
            ))

          ) : (

            <p className="providers-empty">
              Bu film için Türkiye'de dijital yayın
              platformu bilgisi bulunamadı.
            </p>

          )}

        </div>

      </section>

      {/* Oyuncu kadrosu */}
      {cast.length > 0 && (
        <section className="details-cast">

          <h2>Oyuncu Kadrosu</h2>

          <div className="cast-grid">

            {cast.map(person => (
              <article
                key={person.cast_id || person.id}
                className="cast-card"
              >

                <div className="cast-photo">

                  {person.profile_path ? (
                                      <img
                    src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                    alt={person.name}
                    loading="lazy"
                    decoding="async"
                  />
                  ) : (
                    <span>Fotoğraf bulunamadı</span>
                  )}

                </div>

                <h3>{person.name}</h3>

                <p>{person.character}</p>

              </article>
            ))}

          </div>

        </section>
      )}
      {/* Benzer film önerileri */}
{recommendations.length > 0 && (
  <section className="details-recommendations">

    <h2>Benzer Filmler</h2>

    <div className="movie-grid">

      {recommendations.map(film => (
        <MovieCard
          key={film.id}
          movie={film}
          isFavorite={favorites.some(
            favorite => favorite.id === film.id
          )}
          onToggleFavorite={onToggleFavorite}
        />
      ))}

    </div>

  </section>
)}
      {/* Sayfa sonu kaynak bildirimi */}
      <footer className="details-source">

        Yayın platformu verileri (Türkiye):{' '}

        <a
          href="https://www.justwatch.com/tr"
          target="_blank"
          rel="noopener noreferrer"
        >
          JustWatch
        </a>

      </footer>

    </div>
  );
}

export default MovieDetails;