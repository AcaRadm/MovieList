# MovieList

Browse popular movies, search by title and sort results by rating or release date. Open a film to see the cast, directors and available trailers.

## Where the data lives

- TMDB supplies the movie catalog, credits, posters and videos.
- Favorites stay in the current browser's local storage.
- Appwrite records successful searches. The five most frequent search terms drive the Trending Movies section.

## Local setup

Use Node.js 22.12+ and npm.

```sh
npm ci
cp .env.example .env.local
```

Fill in the variables from [.env.example](.env.example).

| Variable | Value |
| --- | --- |
| `VITE_TMDB_API_KEY` | TMDB API key used for movie requests |
| `VITE_APPWRITE_ENDPOINT` | Appwrite API endpoint |
| `VITE_APPWRITE_PROJECT_ID` | Project ID |
| `VITE_APPWRITE_DATABASE_ID` | Database ID |
| `VITE_APPWRITE_COLLECTION_ID` | Collection ID for search counts |

Register localhost as a web platform in Appwrite. Create string attributes `searchTerm` and `poster_url`, and integer attributes `count` and `movie_id`. The client needs read, create and update permissions on search records.

Vite exposes `VITE_` variables in the browser. Never put server-side secrets in these variables.

Run `npm run dev` and open the URL printed by Vite.

## Check the app

Search for a movie, add it to favorites and reload. Open the saved movie to check its details. Search again and inspect the search count in Appwrite.

Use `npm run lint` for ESLint and `npm run build` followed by `npm run preview` to preview the production build.

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.
