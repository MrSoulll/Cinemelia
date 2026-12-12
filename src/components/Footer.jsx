import logo from '../assets/cinemelia logo.svg';
import tmdbLogo from '../assets/tmdb-logo.svg';
import './Footer.css';

function Footer() {
  return (
    <footer className="site-footer">

      <div className="footer-content">

        {/* Cinemelia marka kimliği */}
        <div className="footer-brand">

          <a href="#home" className="footer-logo">
            <img src={logo} alt="Cinemelia" />

            <div className="footer-brand-identity">
              <span className="footer-brand-name">
                Cine<span>melia</span>
              </span>

              <span className="footer-slogan">
                Beyond the Screen
              </span>
            </div>
          </a>

          <p>
            Sinema dünyasını keşfetmenin yeni yolu.
            Favori filmlerini bul ve Melia AI ile
            yeni hikâyeler keşfet.
          </p>

        </div>

        {/* Hızlı bağlantılar */}
        <div className="footer-links">

          <h3>Keşfet</h3>

          <a href="#home">Ana Sayfa</a>
          <a href="#now-playing">Vizyonda</a>
          <a href="#upcoming">Yakında</a>
          <a href="#top-rated">En İyi Filmler</a>
          <a href="#categories">Kategoriler</a>
          <a href="#favorites">Favorilerim</a>

        </div>

        {/* Proje hakkında */}
        <div className="footer-about">

          <h3>Hakkında</h3>

          <p>
            Cinemelia, sinema tutkunları için tasarlanmış
    modern bir film keşif platformudur.
          </p>

        </div>

      </div>

      {/* TMDB ve JustWatch kaynak bildirimi */}
      <div className="footer-sources">

        <a
          href="https://www.themoviedb.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src={tmdbLogo}
            alt="The Movie Database"
            className="footer-tmdb-logo"
          />
        </a>

        <div>
          <p>
            This product uses the TMDB API but is not
            endorsed or certified by TMDB.
          </p>

          <p>
            Yayın platformu verileri:{' '}
            <a
              href="https://www.justwatch.com/tr"
              target="_blank"
              rel="noopener noreferrer"
            >
              JustWatch
            </a>
          </p>
        </div>

      </div>

      {/* Geliştirici imzası */}
      <div className="footer-bottom">

        <p>
          © {new Date().getFullYear()} Cinemelia
        </p>

        <p className="footer-developer">
          Developed by <span>Ermelia</span>
        </p>

      </div>

    </footer>
  );
}

export default Footer;