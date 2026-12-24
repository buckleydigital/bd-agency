# buckleydigital.com.au

Plain HTML, CSS and JS. No build step: GitHub Pages serves the repo root.

- `index.html`: the landing page and all its copy.
- `assets/site.css`: colours and type tokens are at the top.
- `assets/site.js`: the scroll film, reveals and callback form.
- **Callback form:** set `CALLBACK_ENDPOINT` at the top of `assets/site.js` to a URL that accepts a JSON POST. While it is empty, the form opens the visitor's email app instead.
- `film/`: web-sized stills for the scroll film (`d` desktop, `m` phone), made from `frames/`.
