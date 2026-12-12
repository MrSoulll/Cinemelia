import { useEffect, useState, useRef } from 'react';
import { getBackdropUrl } from '../services/tmdb';
import { Star, Info, Ticket, Heart } from 'lucide-react';
import './Hero.css';

function Hero({
  movies = [],
  favorites = [],
  onToggleFavorite
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStart = useRef(null);

  // Otomatik film geçişi
  useEffect(() => {
    if (movies.length <= 1 || isDragging) return;

    const timer = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % movies.length);
    }, 4000);

    return () => clearTimeout(timer);
  }, [movies.length, activeIndex, isDragging]);

  // Sürükleme başlangıcı
  const handlePointerDown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;

    // Butonlara tıklandığında sürükleme başlatma
    if (event.target.closest('a, button')) return;

    dragStart.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId
    };

    event.currentTarget.setPointerCapture(event.pointerId);

    setIsDragging(true);
  };

  // Sürükleme bitişi
  const handlePointerUp = (event) => {
    const start = dragStart.current;

    if (!start || start.pointerId !== event.pointerId) return;

    const distanceX = event.clientX - start.x;
    const distanceY = event.clientY - start.y;

    if (
      movies.length > 1 &&
      Math.abs(distanceX) > 60 &&
      Math.abs(distanceX) > Math.abs(distanceY)
    ) {
      if (distanceX < 0) {
        // Sola kaydırınca sonraki film
        setActiveIndex((prev) =>
          (prev + 1) % movies.length
        );
      } else {
        // Sağa kaydırınca önceki film
        setActiveIndex((prev) =>
          (prev - 1 + movies.length) % movies.length
        );
      }
    }

    dragStart.current = null;
    setIsDragging(false);
  };

  // Sürükleme iptal edilirse
  const handlePointerCancel = () => {
    dragStart.current = null;
    setIsDragging(false);
  };

  if (!movies.length) return null;

  const movie = movies[activeIndex % movies.length];

  const isFavorite = favorites.some(
    (film) => film.id === movie.id
  );

  return (
    <section
      className={`hero ${isDragging ? 'hero-dragging' : ''}`}
      id="home"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onLostPointerCapture={handlePointerCancel}
    >

      {/* Film arka planı */}
      <div
        key={movie.id}
        className="hero-backdrop"
        style={{
          backgroundImage: `url(${getBackdropUrl(movie.backdrop_path)})`
        }}
      />

      <div className="hero-overlay" />

      {/* Film bilgileri */}
      <div className="hero-content">

        <p className="hero-label">
          ÖNE ÇIKAN FİLM
        </p>

        <h1 key={movie.id} className="hero-title">
          {movie.original_title || movie.title}
        </h1>

        <div className="hero-meta">

          <span className="hero-rating">
            <Star size={18} fill="currentColor" />

            {movie.vote_count > 0
              ? movie.vote_average.toFixed(1)
              : '0.0'}
          </span>

          <span>
            {movie.release_date?.slice(0, 4) || 'Bilinmiyor'}
          </span>

        </div>

        {/* Film butonları */}
        <div className="hero-buttons">

          <a
            href={`#movie/${movie.id}`}
            className="hero-button"
          >
            <Info size={18} />
            Detayları Gör
          </a>

          <a
            className="hero-ticket-button"
            href={`https://www.google.com/search?q=${encodeURIComponent(movie.title + ' sinema bileti')}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Ticket size={18} />
            Bilet Al
          </a>

          {/* Favori butonu */}
          <button
            type="button"
            className={`hero-favorite-button ${
              isFavorite ? 'is-favorite' : ''
            }`}
            onClick={() => onToggleFavorite(movie)}
            aria-pressed={isFavorite}
            title={
              isFavorite
                ? 'Favorilerden çıkar'
                : 'Favorilere ekle'
            }
            aria-label={
              isFavorite
                ? 'Favorilerden çıkar'
                : 'Favorilere ekle'
            }
          >
            <Heart
              size={24}
              fill={isFavorite ? 'currentColor' : 'none'}
              color="currentColor"
            />
          </button>

        </div>
      </div>

      {/* Film geçiş noktaları */}
      <div className="hero-dots">

        {movies.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={
              index === activeIndex % movies.length
                ? 'hero-dot active'
                : 'hero-dot'
            }
            onClick={() => setActiveIndex(index)}
            aria-label={`${index + 1}. filme geç`}
          />
        ))}

      </div>
    </section>
  );
}

export default Hero;