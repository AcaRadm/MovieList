# MovieList

Search TMDB for movies, sort results by rating or release date, and explore cast, directors and trailers. Favorites stay in the current browser. Appwrite tracks successful search terms for the Trending Movies section.

## Run locally

Use Node.js 22.12+ and npm.

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local` and fill in the TMDB API key and Appwrite settings.
3. In Appwrite, register localhost as a web platform and configure a collection with string attributes `searchTerm` and `poster_url` and integer attributes `count` and `movie_id`. The client needs permission to read, create and update search records.
4. Run `npm run dev` and open the local URL printed by Vite.

Vite exposes VITE_ variables to the browser. Never use a server-side Appwrite secret here.

## Production build

Run `npm run build` and then `npm run preview` to preview the output.

This product uses the TMDB API but is not endorsed or certified by TMDB.
