# GitHub user data visualization

Search for a GitHub account and explore its repositories in charts: https://gh-viz.artadevs.tech

What is open goes in the address, so it can be shared:
[`/?user=arielmaj&view=metrics`](https://gh-viz.artadevs.tech/?user=arielmaj&view=metrics).

- `vue-front`: Vue, TypeScript, Vite and Tailwind CSS, in GitHub Pages.
- `api`: FastAPI, in Vercel. It keeps the GitHub token out of the browser, and remembers the answers for an hour.

How the parts fit together: [docs/architecture.md](docs/architecture.md).

## Run it

With Python 3.13, Poetry, Node.js 22 or newer and Yarn:

```bash
cp api/.env-sample api/.env
make install
make up-api   # http://127.0.0.1:3000, with sample data
make up-vue   # http://localhost:8080
make test
```

## Deploy

What gets to `main` goes to production, after the tests pass: Vercel deploys the API, and the `Deploy` workflow publishes
the front end to the `gh-pages` branch. When the version in `vue-front/package.json` is new, it also
publishes its release and tag.
