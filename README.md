# 365 Days of You and Me

A no-build static scrapbook site. The deployable site lives in [`site/`](site/); reference screenshots stay outside the published folder in [`reference/screenshots/`](reference/screenshots/) and are ignored by Git so their chat context stays local.

## Preview locally

From this project folder, run:

```powershell
python -m http.server 8000 --directory site
```

Then open <http://localhost:8000>. Stop the server with `Ctrl+C`.

Check for broken local files before publishing with `python scripts/validate_site.py`.

## Change things later

- Edit chapter text, layout, and curated media in `site/index.html`.
- Edit colors, responsive layout, and animation in `site/styles.css`.
- Edit interactions in `site/script.js`.
- Edit gallery captions, ordering, sources, and video posters in `site/media-data.js`.
- Put new original photos and videos in `site/media/` and add them to `site/media-data.js`. Keep generated HEIC conversions and video posters in `site/assets/media-web/`.
- Keep reference screenshots in `reference/screenshots/`; they are not published.

The files under `site/media/` are the supplied originals. Keep their filenames stable, since the chapter markup and media manifest refer to them.

## Deploy with GitHub Pages

The repository includes `.github/workflows/deploy-pages.yml`. It publishes only `site/` when changes are pushed to `main`; no package installation or build step is needed.

1. Create a GitHub repository and push this project to its `main` branch.
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Alternatively, add a `PAGES_TOKEN` Actions secret containing a personal access token with repository administration and Pages write permissions; the workflow can then enable Pages automatically if needed.
3. Push a change to `main` (or run **Deploy scrapbook to GitHub Pages** from the **Actions** tab). Open the URL shown in the completed workflow.

The originals total about 327 MB, with each file below 50 MiB. That fits GitHub Pages’ 1 GB published-site limit and stays below GitHub’s 50 MiB push warning threshold. Cloudflare Pages has a 25 MiB per-file limit, and Netlify says files over 10 MB are not well-supported by its CDN, so this project is prepared for GitHub Pages.

## Before publishing

GitHub Pages serves the site publicly. Every photo and video in `site/media/` is reachable by its URL even when the gallery is closed or filtered. Only publish if you are comfortable sharing the included personal media with anyone who has the site link. A private GitHub repository does not make the published Pages site private.

The site currently has no background music file. Add your music to `site/media/` and wire its player into `site/index.html` and `site/script.js` when you’re ready.
# anniversary-web
