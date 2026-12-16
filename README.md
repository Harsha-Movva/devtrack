# DevTrack

DevTrack is a MERN task and bug tracking application. The repository contains an
ES-module Express API in `server/` and a React/Vite client in `client/`.

## Requirements

- Node.js 20 or newer
- MongoDB, local or hosted

## Configuration

Copy `.env.example` to `server/.env` and set `PORT` and `MONGO_URI`. Set
`CLIENT_URL` to the client origin when it differs from `http://localhost:5173`.
Keep secrets out of source control.

## Run locally

Install dependencies in each application directory:

```sh
npm install --prefix server
npm install --prefix client
```

Start the API and client in separate terminals:

```sh
npm run dev --prefix server
npm run dev --prefix client
```

The API listens on `PORT` and exposes `GET /api/health`. The client proxies
`/api` requests to `http://localhost:5000` during development.
