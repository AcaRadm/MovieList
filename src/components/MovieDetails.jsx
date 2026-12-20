import { useEffect, useRef, useState } from 'react'

const imageBase = 'https://image.tmdb.org/t/p/w1280'

export default function MovieDetails({ movie, onClose, favorite, onToggle }) {
  const dialog = useRef(null)
  const [details, setDetails] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const panel = dialog.current
    panel.showModal()
    const controller = new AbortController()
    const url = `https://api.themoviedb.org/3/movie/${movie.id}?api_key=${import.meta.env.VITE_TMDB_API_KEY}&append_to_response=credits,videos`
    fetch(url, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Movie unavailable')
        return response.json()
      })
      .then(setDetails)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => {
      controller.abort()
      panel.close()
    }
  }, [movie.id])

  const film = details || movie
  const artwork = film.backdrop_path || film.poster_path
  const cover = artwork ? imageBase + artwork : movie.poster
  const director = film.credits?.crew.filter(person => person.job === 'Director')
  const cast = film.credits?.cast.slice(0, 5)
  const trailers = film.videos?.results.filter(video => video.site === 'YouTube' && video.type === 'Trailer')
  const trailer = trailers?.find(video => video.official) || trailers?.[0]

  const [saveError, setSaveError] = useState(false)

  return (
    <dialog ref={dialog} aria-labelledby="movie-title" onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) dialog.current.close()
      }}
      className="movie-details m-auto w-[94vw] max-w-3xl rounded-3xl border border-white/15 bg-[#07142b]/95 text-white shadow-2xl">
      <article>
        <div className="sticky top-0 z-10 h-0">
          <button aria-label="Close details" onClick={() => dialog.current.close()}
            className="absolute right-4 top-4 size-10 cursor-pointer rounded-full border border-white/25 bg-black/70 text-2xl hover:bg-black">×</button>
        </div>
        {cover && <img src={cover} alt="" className="h-[30vh] max-h-80 w-full object-cover object-[50%_30%] mask-b-from-50%" />}
        <div className={`relative space-y-4 px-6 pb-7 sm:px-9 ${cover ? '-mt-12' : 'pt-16'}`}>
          <h2 id="movie-title" className="pr-10 text-3xl sm:text-4xl">{film.title || 'Movie details'}</h2>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-light-200">
            {!!film.vote_count && <span className="text-amber-300">★ {film.vote_average.toFixed(1)} / 10 ({film.vote_count.toLocaleString('en-US')} votes)</span>}
            <span>{film.release_date}</span>
            {!!film.runtime && <span>{film.runtime} min</span>}
          </div>
          {film.genres?.length > 0 && <p className="text-light-100">{film.genres.map(g => g.name).join(' · ')}</p>}
          <p className="leading-relaxed text-slate-200">{film.overview || (details && 'No overview available.')}</p>
          {!details && <p role="status">{failed ? 'Could not load full details. Please try again.' : 'Loading details…'}</p>}
          {director?.length > 0 && <p><strong>Director </strong>{director.map(p => p.name).join(', ')}</p>}
          {cast?.length > 0 && <p><strong>Cast </strong>{cast.map(p => p.name).join(', ')}</p>}
          <div className="flex flex-wrap gap-3 pt-2">
            {trailer && <a className="rounded-xl bg-light-100 px-5 py-3 font-bold text-primary hover:bg-white"
              href={`https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}`} target="_blank" rel="noreferrer">▶ Watch Trailer</a>}
            {film.title && <button aria-pressed={favorite} onClick={() => setSaveError(!onToggle(film))}
              className="cursor-pointer rounded-xl border border-white/25 px-5 py-3 hover:bg-white/10">
              {favorite ? '♥ In Favorites' : '♡ Add to Favorites'}
            </button>}
          </div>
          {saveError && <p role="alert">Could not save favorites in this browser.</p>}
        </div>
      </article>
    </dialog>
  )
}
