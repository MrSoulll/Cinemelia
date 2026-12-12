import { useEffect, useState, useRef } from 'react';

import {
  Home,
  Ticket,
  CalendarDays,
  Trophy,
  LayoutGrid,
  Heart,
  Search,
  X,
  Menu,
  Star,
  ChevronRight,
  Film
} from 'lucide-react';

import { searchMovies, getPosterUrl } from '../services/tmdb';

import logo from '../assets/cinemelia logo.svg';
import meliaAIIcon from '../assets/meliaAI.png';
import './Navbar.css';

// Navigasyon bağlantıları
const navigationLinks = [
  { href: '#home', icon: Home, text: 'Ana Sayfa' },
  { href: '#now-playing', icon: Ticket, text: 'Vizyonda' },
  { href: '#upcoming', icon: CalendarDays, text: 'Yakında' },
  { href: '#top-rated', icon: Trophy, text: 'En İyiler' },
  { href: '#categories', icon: LayoutGrid, text: 'Kategoriler' },
  { href: '#favorites', icon: Heart, text: 'Favoriler' }
];

function Navbar({ search, onSearchChange, onOpenAI }) {

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [searchData, setSearchData] = useState({
    query: '',
    results: [],
    status: 'idle',
    total: 0
  });

  const searchRef = useRef(null);
  const navbarRef = useRef(null);

  const query = search.trim();

  // Kullanıcı yazarken otomatik film arama
  useEffect(() => {

    if (!query || !isSearchOpen) return;

    const controller = new AbortController();

    const timer = setTimeout(async () => {

      setSearchData({
        query,
        results: [],
        status: 'loading',
        total: 0
      });

      try {

        const data = await searchMovies(
          query,
          1,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setSearchData({
            query,
            results: (data.results || []).slice(0, 5),
            status: 'success',
            total: data.total_results || 0
          });
        }

      } catch (error) {

        if (controller.signal.aborted) return;

        setSearchData({
          query,
          results: [],
          status: 'error',
          total: 0
        });

      }

    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [query, isSearchOpen]);

  // Dışarı tıklandığında menüleri kapat
  useEffect(() => {

    const handleOutsideClick = (event) => {

      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setIsSearchOpen(false);
      }

      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }

    };

    const handleRouteChange = () => {
      setIsSearchOpen(false);
      setIsMenuOpen(false);
    };

    document.addEventListener(
      'pointerdown',
      handleOutsideClick
    );

    window.addEventListener(
      'hashchange',
      handleRouteChange
    );

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsideClick
      );

      window.removeEventListener(
        'hashchange',
        handleRouteChange
      );
    };

  }, []);

  // Mobil menüyü aç veya kapat
  const toggleMenu = () => {
    setIsMenuOpen(previous => !previous);
    setIsSearchOpen(false);
  };

  // Navigasyon bağlantısı seçildiğinde
  const closeMenus = () => {
    setIsMenuOpen(false);
    setIsSearchOpen(false);
  };

  // Arama alanını aç
  const openSearch = () => {
    setIsSearchOpen(true);
    setIsMenuOpen(false);
  };

  // Tüm arama sonuçlarını aç
  const handleSearchSubmit = (event) => {

    event.preventDefault();

    if (!query) return;

    closeMenus();

    window.location.hash =
      `#search/${encodeURIComponent(query)}`;

  };

  // Film detayına geçerken aramayı kapat
  const handleMovieSelect = () => {
    closeMenus();
    onSearchChange('');
  };

  // Melia AI asistanını aç
  const handleOpenAI = () => {
    closeMenus();
    onOpenAI?.();
  };

  // Güncel arama sonuçlarını kontrol et
  const isCurrentQuery = searchData.query === query;

  const searchResults = isCurrentQuery
    ? searchData.results
    : [];

  const searchStatus = isCurrentQuery
    ? searchData.status
    : 'loading';

  return (
    <header
      className="navbar"
      ref={navbarRef}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          closeMenus();
        }
      }}
    >

      {/* Logo, marka yazısı ve slogan */}
      <a
        href="#home"
        className="brand navbar-brand"
        onClick={closeMenus}
      >

        <img
          src={logo}
          alt="Cinemelia logo"
          className="navbar-logo"
        />

        <div className="brand-identity">

          <span className="brand-text">
            Cine<span>melia</span>
          </span>

          <span className="brand-slogan">
            Beyond the Screen
          </span>

        </div>

      </a>

      {/* Navigasyon menüsü */}
      <nav
        id="main-navigation"
        className={`nav-links ${
          isMenuOpen ? 'mobile-open' : ''
        }`}
        aria-label="Ana menü"
      >

        {navigationLinks.map(({ href, icon: Icon, text }) => (

          <a
            key={href}
            href={href}
            className="nav-link"
            onClick={closeMenus}
          >
            <Icon size={19} />
            <span>{text}</span>
          </a>

        ))}

      </nav>

      {/* Navbar sağ bölümü */}
      <div className="navbar-actions">

        {/* Film arama alanı */}
        <div
          className="search-area"
          ref={searchRef}
        >

          <form
            className="search-box"
            role="search"
            onSubmit={handleSearchSubmit}
          >

            <Search size={19} />

            <input
              type="text"
              placeholder="Film ara..."
              aria-label="Film ara"
              autoComplete="off"
              value={search}
              onFocus={openSearch}
              onClick={openSearch}
              onChange={(event) => {
                onSearchChange(event.target.value);
                openSearch();
              }}
            />

            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => onSearchChange('')}
                aria-label="Aramayı temizle"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            )}

          </form>

          {/* Açılır arama sonuçları */}
          {isSearchOpen && query && (

            <div className="search-dropdown">

              <div className="search-dropdown-header">
                Arama Sonuçları
              </div>

              {searchStatus === 'loading' && (
                <div
                  className="search-status"
                  role="status"
                >
                  Filmler aranıyor...
                </div>
              )}

              {searchStatus === 'error' && (
                <div
                  className="search-status"
                  role="alert"
                >
                  Arama sonuçları yüklenemedi.
                </div>
              )}

              {searchStatus === 'success' &&
                searchResults.length === 0 && (
                  <div
                    className="search-status"
                    role="status"
                  >
                    Aradığın film bulunamadı.
                  </div>
              )}

              {/* Bulunan filmler */}
              {searchResults.map(movie => (

                <a
                  key={movie.id}
                  href={`#movie/${movie.id}`}
                  className="search-result"
                  onClick={handleMovieSelect}
                >

                  <div className="search-result-poster">

                    {movie.poster_path ? (
                      <img
                        src={getPosterUrl(movie.poster_path)}
                        alt={movie.original_title || movie.title}
                        loading="lazy"
                      />
                    ) : (
                      <Film size={22} />
                    )}

                  </div>

                  <div className="search-result-info">

                    <h3>
                      {movie.original_title || movie.title}
                    </h3>

                    <div className="search-result-meta">

                      <span>
                        {movie.release_date?.slice(0, 4) ||
                          'Bilinmiyor'}
                      </span>

                      <span className="search-result-rating">

                        <Star size={13} fill="currentColor" />

                        {movie.vote_average?.toFixed(1) ||
                          '0.0'}

                      </span>

                    </div>

                  </div>

                  <ChevronRight
                    size={17}
                    className="search-result-arrow"
                  />

                </a>

              ))}

              {/* Tüm sonuçları göster */}
              {searchStatus === 'success' &&
                searchResults.length > 0 && (

                  <a
                    href={`#search/${encodeURIComponent(query)}`}
                    className="search-view-all"
                    onClick={closeMenus}
                  >
                    Tüm sonuçları gör ({searchData.total})
                    <ChevronRight size={17} />
                  </a>

              )}

            </div>

          )}

        </div>

        {/* Melia AI */}
        <button
          type="button"
          className="melia-ai-trigger"
          onClick={handleOpenAI}
          aria-label="Melia AI asistanını aç"
        >

          <img
            src={meliaAIIcon}
            alt=""
            className="melia-ai-icon"
          />

          <span className="melia-ai-text">
            Melia<span>AI</span>
          </span>

        </button>

        {/* Mobil hamburger menüsü */}
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="main-navigation"
          aria-label={
            isMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'
          }
        >

          {isMenuOpen ? (
            <X size={26} strokeWidth={1.5} />
          ) : (
            <Menu size={26} strokeWidth={1.5} />
          )}

        </button>

      </div>

    </header>
  );
}

export default Navbar;