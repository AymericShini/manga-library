# Manga Library

Manga Library keeps track of the manga its owner reads: where they stopped, and where to continue. The owner can share chosen manga on a public page. It never hosts chapters.

This is phase 1 work in progress. The plan is in `docs/roadmap.md`.

## Requirements

- Node.js 26.13.1 and npm 11.20.0. On Windows with nvm, put Node.js 26 first in each new PowerShell window:

  ```powershell
  $env:Path = "$env:APPDATA\nvm\v26.13.1;$env:Path"
  ```

## Install

```powershell
npm ci
npx playwright install chromium
```

## Set up the database once

Copy `.env.example` to `.env` and change the paths if you want. Then create the database:

```powershell
npm run db:init
```

The app never creates a database by itself. Database changes run when the app starts, after a checked backup in `BACKUP_DIR`. `npm run db:undo` undoes the last change.

## Run

Two terminals:

```powershell
npm run dev:server
```

```powershell
npm run dev:web
```

Then open http://localhost:5173.

To run the built app instead: `npm run build`, then `npm start`, and open http://127.0.0.1:3000. Every command reads `.env` when it exists. Without one, set the four settings as environment variables.

## Test

```powershell
npm test
npm run test:e2e
```

The browser tests build the app and run it on a new temporary database in `.e2e/`. That folder is ignored by Git, and you can delete it at any time.
