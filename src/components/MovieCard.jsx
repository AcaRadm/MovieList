const MovieCard = ({
    onOpen,
    movie: {
        title,
        vote_average,
        poster_path,
        release_date,
        original_language
    }
}) => {
    return (
        <div className="movie-card relative">
            <button
                className="absolute inset-0 cursor-pointer rounded-2xl hover:ring-2 hover:ring-light-200/60 focus-visible:outline-sky-300"
                aria-label={`View details for ${title}`}
                onClick={onOpen}
            />
            <img
                src={
                    poster_path
                        ? `https://image.tmdb.org/t/p/w500${poster_path}`
                        : '/no-movie.png'
                }
                alt={title}
            />

            <div className="mt-4">
                <h3>{title}</h3>

                <div className="content">
                    <div className="rating">
                        <img src="/star.svg" alt="Star Icon" />
                        <p>
                            {vote_average != null ? vote_average.toFixed(1) : 'N/A'}
                        </p>
                    </div>

                    <span>•</span>

                    <p className="lang">
                        {original_language || 'N/A'}
                    </p>

                    <span>•</span>

                    <p className="year">
                        {release_date ? release_date.split('-')[0] : 'N/A'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default MovieCard;