# Standalone Study Player

Static, no-iframe player UI for GitHub Pages.

## Publish
1. In GitHub open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/docs`, then Save.
4. Your site will appear at `https://dark-shadowblade.github.io/Bdhjdoeodjbs/`.

## Current capability
- Parses the supplied Arya Vidya `play.php` URL and displays title, poster and lecture IDs.
- Plays a direct `video_url` when one is present.
- Uses HLS.js for HLS sources and the browser's native player where supported.
- No iframe and no JWT is stored in this repository.

## Important limitation
GitHub Pages is static hosting. Your sample link has an empty `video_url=`, so it contains metadata but no media source. A separate trusted server-side playback resolver is needed to perform any authorized authenticated playback request. Do not put a JWT in this repository or in browser JavaScript; this is a public repository.
