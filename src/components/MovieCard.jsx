import { memo } from 'react';
import { Heart, Star } from 'lucide-react';
import { getPosterUrl } from '../services/tmdb';
import './MovieCard.css';

function MovieCard({ movie, isFavorite, onToggleFavorite }) {

  // Film adı ve detay sayfasının bağlantısı
  const title = movie.original_title || movie.title;
  const detailsUrl = `#movie/${movie.id}`;

  return (
    <article className="movie-card">

      <div className="movie-poster">

        {/* Tıklanabilir film afişi */}
        <a
          href={detailsUrl}
          className="movie-poster-link"
          aria-label={`${title} film detaylarını gör`}
        >

          {movie.poster_path ? (
            <img
              src={getPosterUrl(movie.poster_path)}

              srcSet={`
                ${getPosterUrl(movie.poster_path, 'w185')} 185w,
                ${getPosterUrl(movie.poster_path, 'w342')} 342w,
                ${getPosterUrl(movie.poster_path, 'w500')} 500w
              `}

              sizes="
                (max-width: 600px) 46vw,
                (max-width: 768px) 30vw,
                (max-width: 1024px) 23vw,
                220px
              "

              alt={title}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="movie-no-poster">
              Poster bulunamadı
            </div>
          )}

        </a>

        {/* Favori butonu */}
        <button
          type="button"
          className={`movie-favorite ${isFavorite ? 'selected' : ''}`}
          onClick={() => onToggleFavorite(movie)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
        >
          <Heart
            size={20}
            fill={isFavorite ? 'currentColor' : 'none'}
            color="currentColor"
          />
        </button>

      </div>

      <div className="movie-information">

        {/* Tıklanabilir film adı */}
        <h3>
          <a href={detailsUrl} className="movie-title-link">
            {title}
          </a>
        </h3>

        {/* Film yılı ve puanı */}
        <div className="movie-meta">

          <span>
            {movie.release_date?.slice(0, 4) || 'Bilinmiyor'}
          </span>

          <span className="movie-rating">
            <Star size={15} fill="currentColor" />
            {movie.vote_average?.toFixed(1) || '0.0'}
          </span>

        </div>

      </div>

    </article>
  );
}

export default memo(MovieCard);