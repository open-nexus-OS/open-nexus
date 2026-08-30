# Website

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

## Installation

```bash
yarn
```

## Local Development

```bash
yarn start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Build

```bash
yarn build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Deployment

Using SSH:

```bash
USE_SSH=true yarn deploy
```

Not using SSH:

```bash
GIT_USER=<Your GitHub username> yarn deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.

## Search engine submission (IndexNow)

After a deploy, changed pages are pushed to Bing, Yandex, Seznam and Naver in one
call via [IndexNow](https://www.indexnow.org/). `yarn deploy` / `npm run deploy`
triggers this automatically through the `postdeploy` script; you can also run it
by hand:

```bash
npm run indexnow             # submit pages whose HTML changed since last run
npm run indexnow -- --all    # submit every URL in the sitemap
npm run indexnow -- --dry-run
```

The API key lives in `static/<key>.txt` and must stay reachable at
`https://open-nexus-os.io/<key>.txt` — that file is how IndexNow verifies we own
the domain. Do not rename or delete it. Submission state is tracked in
`.indexnow-state.json` (untracked); delete it to force a full resubmit.
