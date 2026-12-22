import { useRef, useState, useEffect, useCallback } from 'react'
import MovieDetails from './components/MovieDetails'
import Search from './components/Search'
import Spinner from './components/Spinner'
import MovieCard from './components/MovieCard'
import { getTrendingMovies, updateSearchCount } from './appwrite'

const API_BASE_URL = 'https://api.themoviedb.org/3'
const API_KEY = import.meta.env.VITE_TMDB_API_KEY

const sortOptions = {
  rating: ['Highest rated', (a, b) => b.vote_average - a.vote_average],
  newest: ['Newest first', (a, b) => (b.release_date || '').localeCompare(a.release_date || '')],
  oldest: ['Oldest first', (a, b) => (a.release_date || '9999').localeCompare(b.release_date || '9999')],
}

function readFavorites() {
  const saved = []
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith('favorite-movie-')) continue
      try {
        const movie = JSON.parse(localStorage.getItem(key))
        if (movie?.title && key === `favorite-movie-${movie.id}`) saved.push(movie)
      } catch { /* Skip invalid entries. */ }
    }
  } catch { return [] }
  return saved
}

const App = () => {
  const favoritesDialog = useRef(null)
  const [favorites, setFavorites] = useState(readFavorites)
  const [removeError, setRemoveError] = useState(false)

  function toggleFavorite({ id, title, poster_path }) {
    const key = `favorite-movie-${id}`
    try {
      if (favorites.some(movie => movie.id === id)) {
        localStorage.removeItem(key)
        setFavorites(current => current.filter(movie => movie.id !== id))
      } else {
        const movie = { id, title, poster_path }
        localStorage.setItem(key, JSON.stringify(movie))
        setFavorites(current => [...current, movie])
      }
      setRemoveError(false)
      return true
    } catch { return false }
  }

  useEffect(() => {
    const refresh = () => setFavorites(readFavorites())
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])

  const [selectedMovie, setSelectedMovie] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [movieList, setMovieList] = useState([])
  const [trendingMovies, setTrendingMovies] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [debounceSearchTerm, setDebounceSearchTerm] = useState('')

  const [sortBy, setSortBy] = useState('')
  const sortedMovies = sortBy ? [...movieList].sort(sortOptions[sortBy][1]) : movieList

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounceSearchTerm(searchTerm)
    }, 750)

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Fetch trending movies from Appwrite
  const loadTrendingMovies = useCallback(async () => {
    try {
      const movies = await getTrendingMovies()
      setTrendingMovies(movies)
    } catch (error) {
      console.error('Error fetching trending movies:', error)
    }
  }, [])

  // Fetch movies from TMDB
  const fetchMovies = useCallback(async (query = '') => {
    setIsLoading(true)
    setErrorMessage('')

    try {
      const endpoint = query.trim()
        ? `${API_BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query.trim())}`
        : `${API_BASE_URL}/discover/movie?api_key=${API_KEY}&sort_by=popularity.desc`

      const response = await fetch(endpoint)

      if (!response.ok) {
        throw new Error(`Failed to fetch movies: ${response.status}`)
      }

      const data = await response.json()

      setMovieList(data.results || [])

      if (query.trim() && data.results?.length > 0) {
        await updateSearchCount(query.trim(), data.results[0])
        await loadTrendingMovies()
      }
    } catch (error) {
      setErrorMessage(error.message)
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }, [loadTrendingMovies])

  // Fetch movies when search changes
  useEffect(() => {
    fetchMovies(debounceSearchTerm)
  }, [debounceSearchTerm, fetchMovies])

  // Load trending movies on startup
  useEffect(() => {
    loadTrendingMovies()
  }, [loadTrendingMovies])

  return (
    <main>
      <div className="pattern" />

      <div className="wrapper">
        <button className="ml-auto flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 font-medium text-white hover:bg-white/15"
          onClick={() => favoritesDialog.current.showModal()}>
          <span aria-hidden="true" className="text-xl text-rose-400">♥</span>
          Favorites ({favorites.length})
        </button>
        <header>
          <img src="/hero.png" alt="Hero Banner" />

          <h1>
            Find <span className="text-gradient">Movies</span> You'll Enjoy
            Without the Hassle!
          </h1>
        </header>

        <Search
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        {trendingMovies.length > 0 && (
          <section className="trending">
            <h2>Trending Movies</h2>

            <ul>
              {trendingMovies.map((movie, index) => (
                <li key={movie.$id}>
                  <p className="fancy-text">{index + 1}</p>

                  <button
                    className="cursor-pointer rounded-lg"
                    disabled={!movie.movie_id}
                    aria-label={`View details for ${movie.searchTerm}`}
                    onClick={() => setSelectedMovie({ id: movie.movie_id, poster: movie.poster_url })}
                  >
                    <img
                    src={movie.poster_url || '/no-movie.png'}
                    alt={movie.searchTerm || 'Movie poster'}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="all-movies">
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <h2>{debounceSearchTerm.trim() ? 'Search Results' : 'All Movies'}</h2>
            <label className="flex items-center gap-3 text-sm text-light-200">
              Sort by
              <span className="relative">
                <select
                  className="appearance-none cursor-pointer rounded-lg border border-white/20 bg-[#091932] pl-3 pr-10 py-2 text-white focus-visible:outline-sky-400"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                >
                  <option value="">Default</option>
                  {Object.entries(sortOptions).map(([key, [label]]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
                <svg aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2"
                  viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <path d="M3 6l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </label>
          </div>

          {isLoading ? (
            <Spinner />
          ) : errorMessage ? (
            <p className="text-red-500">{errorMessage}</p>
          ) : debounceSearchTerm.trim() && movieList.length === 0 ? (
            <p role="status" className="py-8 text-center text-light-200">
              No movies found. Try a different title.
            </p>
          ) : (
            <ul>
              {sortedMovies.map((movie) => (
                <li key={movie.id}>
                  <MovieCard movie={movie} onOpen={() => setSelectedMovie(movie)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <dialog ref={favoritesDialog} aria-labelledby="favorites-heading"
        className="movie-details m-auto w-[94vw] max-w-4xl rounded-3xl border border-white/15 bg-[#07142b] text-white"
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}>
        <section className="px-5 pb-6">
          <div className="sticky top-0 z-10 mb-4 flex items-center justify-between bg-[#07142b] py-4">
            <h2 id="favorites-heading">My Favorites ({favorites.length})</h2>
            <button aria-label="Close favorites" className="size-10 cursor-pointer rounded-full bg-white/10 text-2xl hover:bg-white/20"
              onClick={() => favoritesDialog.current.close()}>×</button>
          </div>
          {removeError && <p role="alert">Could not remove this movie. Please try again.</p>}
          {!favorites.length && <p className="py-12 text-center text-light-200">Open a movie and choose “Add to Favorites” to save it here.</p>}
          <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
            {favorites.map(movie => (
              <li key={movie.id} className="relative">
                <button className="w-full cursor-pointer text-left hover:text-light-200" onClick={() => setSelectedMovie(movie)}>
                  <img className="mb-2 aspect-[2/3] w-full rounded-xl object-cover" alt=""
                    src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '/no-movie.png'} />
                  {movie.title}
                </button>
                <button aria-label={`Remove ${movie.title} from favorites`} title="Remove from favorites"
                  className="absolute right-2 top-2 size-10 cursor-pointer rounded-full bg-black/80 text-xl text-rose-400 hover:bg-black"
                  onClick={() => setRemoveError(!toggleFavorite(movie))}>♥</button>
              </li>
            ))}
          </ul>
        </section>
      </dialog>
      {selectedMovie && (
        <MovieDetails movie={selectedMovie} onToggle={toggleFavorite}
          favorite={favorites.some(movie => movie.id === selectedMovie.id)} onClose={() => setSelectedMovie(null)} />
      )}
    </main>
  )
}

export default App