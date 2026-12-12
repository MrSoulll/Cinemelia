import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import meliaPlugin from './server/melia.js'
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const headers = {
    Authorization: `Bearer ${env.TMDB_ACCESS_TOKEN}`,
    Accept: 'application/json'
  }

  return {
    plugins: [
  react(),
  meliaPlugin(env.GEMINI_API_KEY)
],

    server: {
      proxy: {

        // Film detayları
        '^/api/movies/[0-9]+(?:\\?|$)': {
          target: 'https://api.themoviedb.org',
          changeOrigin: true,
          rewrite: (path) =>
            path.replace('/api/movies/', '/3/movie/'),
          headers
        },

        // Film arama sistemi
        '/api/movies/search': {
          target: 'https://api.themoviedb.org',
          changeOrigin: true,
          rewrite: (path) =>
            path.replace('/api/movies/search', '/3/search/movie'),
          headers
        },

        // Popüler filmler
        '/api/movies/popular': {
          target: 'https://api.themoviedb.org',
          changeOrigin: true,
          rewrite: (path) =>
            path.replace('/api/movies/popular', '/3/movie/popular'),
          headers
        },

        // Haftanın trend filmleri
        '/api/movies/trending': {
          target: 'https://api.themoviedb.org',
          changeOrigin: true,
          rewrite: (path) =>
            path.replace('/api/movies/trending', '/3/trending/movie/week'),
          headers
        },

        // Film arka plan görselleri
        '^/api/movies/[0-9]+/images(?:\\?|$)': {
          target: 'https://api.themoviedb.org',
          changeOrigin: true,
          rewrite: (path) =>
            path.replace('/api/movies/', '/3/movie/'),
          headers
        },

        // Vizyonda, yakında ve en iyi filmler
        '^/api/movies/(now_playing|upcoming|top_rated)(?:\\?|$)': {
          target: 'https://api.themoviedb.org',
          changeOrigin: true,
          rewrite: (path) =>
            path.replace('/api/movies/', '/3/movie/'),
          headers
        },

        // Film kategorileri ve önerileri
        '/api/movies/discover': {
          target: 'https://api.themoviedb.org',
          changeOrigin: true,
          rewrite: (path) =>
            path.replace('/api/movies/discover', '/3/discover/movie'),
          headers
        }

      }
    }
  }
})