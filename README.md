<p align="center">
  <img src=".github/assets/banner.png" alt="Lumos For Astro" width="720">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/create-lumos"><img alt="npm version" src="https://img.shields.io/npm/v/create-lumos?labelColor=1E1E1E&color=C6FB50"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/npm/l/create-lumos?labelColor=1E1E1E&color=C6FB50"></a>
  <a href="https://github.com/lumosframework/lumos-for-astro/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/lumosframework/lumos-for-astro/actions/workflows/ci.yml/badge.svg"></a>
</p>

A component and styling framework for building Astro sites, designed around
efficiency, scalability and accessibility.

Documentation lives at **[lumosframework.com](https://lumosframework.com)**.

## Getting started

```sh
npm create lumos@latest my-site
```

That scaffolds a new site from this repository and installs its dependencies
with whichever package manager you ran it with. Then:

```sh
cd my-site
npm run dev
```

| Script            | What it does                      |
| ----------------- | --------------------------------- |
| `npm run dev`     | Starts the dev server             |
| `npm run build`   | Builds the site to `dist/`        |
| `npm run preview` | Serves the built site             |
| `npm run check`   | Type-checks every `.astro` file   |
| `npm run format`  | Formats the project with Prettier |

## Deploying to CDmon

`.github/workflows/deploy.yml` builds the site and uploads `dist/` (including `.htaccess`) to CDmon over FTP. It only uploads changed files and never wipes the server.

**One-time setup.** In GitHub, go to Settings → Secrets and variables → Actions and add three repository secrets: `FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD`.

**Run a deploy.** Actions → Deploy → Run workflow. If CDmon's FTP doesn't answer, it waits a minute and tries once more.

**Monthly deploy.** It also runs on the 1st of each month, so CDmon doesn't switch FTP off for lack of use. It publishes whatever is in `main` and Sanity that day. GitHub pauses scheduled runs after 60 days without activity in a public repository; turn them back on from Actions → Deploy.

**Turn on automatic deploys.** In `deploy.yml`, uncomment the trigger you want under `on:`:

- `push` deploys on every push to `main` (ignoring changes only under `studio/`, `assets-src/` or Markdown files).
- `repository_dispatch` deploys when Sanity content is published (needs the webhook below).

**Sanity webhook (later).**

1. In GitHub, create a fine-grained personal access token limited to this repository, with **Contents: Read and write**. Don't store it in the repo or in GitHub secrets.
2. In Sanity, go to manage → API → Webhooks → Create webhook.
3. URL: `https://api.github.com/repos/<owner>/<repo>/dispatches`, method `POST`, trigger on create, update and delete for the production dataset.
4. Projection (body): `{"event_type": "sanity-publish"}`.
5. HTTP headers: `Authorization: Bearer <your-token>` and `Accept: application/vnd.github+json`.
6. Uncomment the `repository_dispatch` trigger in `deploy.yml`.

## Documentation

Component reference, styling guides and examples are at
[lumosframework.com](https://lumosframework.com).

## License

[MIT](LICENSE)
