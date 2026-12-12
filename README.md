# PG Fit

Personal training, nutrition, progress and scalp-care journal. No account or build step required.

## Open the app

Download PG-Fit.html and open the saved file in a browser. It includes the entire interface, artwork and logic. Keep the same file location and browser, since file storage can vary by browser.

For the hosted PWA, serve this directory on HTTPS or run `python -m http.server 8765 --bind 127.0.0.1` here and open http://127.0.0.1:8765/ on the same computer. The app caches its core files after the first successful load. Installation depends on browser support.

## Your data

Use Settings → Download backup before changing browsers, moving files or clearing storage. Restore the JSON on the new device. Backups include photos and notes. Do not commit them. The app uses the previous pgfit-v2 local storage key. Daily values are totals, and weekly sessions run Monday to Sunday.

## Editing

Edit index.html and app.js. Increment the cache version in sw.js when changing assets. Regenerate the standalone file with `node build.cjs`.
