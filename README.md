# Git Explorer

A React app that searches any GitHub user's 10 most recently updated repositories.

**Live:** https://ps8023724-sys.github.io/git-explorer/

## Features
- Text input for a GitHub username
- Loading spinner and skeleton cards while fetching
- Repo cards with name, description, language, stars and last updated date
- Error messages for invalid usernames (404) and rate limits
- Click a card to open the repo on GitHub
- Language filter dropdown (bonus)

## Built with
React, Vite and the GitHub REST API (`fetch` with `useEffect` and `AbortController`).

## Run locally
    npm install
    npm run dev