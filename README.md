# OSINT Explorer

A no-key geopolitical news research dashboard powered by GDELT DOC 2.0.

## Deploy to Vercel
1. Unzip this package.
2. Create a GitHub repository and upload `index.html` and the `api` folder, preserving the folder structure.
3. In Vercel, choose Add New > Project, import the repository, and deploy. Framework preset: Other. No environment variables or build command required.
4. Open the assigned `.vercel.app` address and search a topic.

The search endpoint is a Vercel serverless function at `/api/search`; opening `index.html` locally will show the interface but **live search will not work** without deployment or a compatible local server.

## Features
- Geopolitical keyword search, time and language filters
- Direct links to original reporting
- Save articles in browser localStorage; export CSV
- No paid API key, database or external JavaScript dependencies

## Important limitations
- GDELT may throttle or return temporary errors. This app shows those errors rather than inventing results.
- News coverage is not event verification or independent corroboration.
- Saved articles stay in one browser; clearing site data removes them.
- No automated alerts, article-body retrieval, AI summaries, or geographic event mapping in this version.
- This package has been syntax checked but live GDELT retrieval must be tested after deployment.

Sources: https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/ and https://vercel.com/docs/functions
