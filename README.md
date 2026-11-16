# Saxofón Paso a Paso

Learn the saxophone with Spanish note names (Do, Re, Mi, Fa, Sol, La, Si). The app UI is in Spanish (Rioplatense). A 3D saxophone shows which keys to press for every note, songs are ordered by difficulty, and you can import your own sheet music.

| Folder | What | Stack | Deploy |
|---|---|---|---|
| `web/` | Frontend | Next.js 16, React 19, TypeScript, three.js (@react-three/fiber) | Vercel |
| `api/` | Import API | C# / .NET 10 minimal API | Docker on a VPS (e.g. DigitalOcean) |

## Features

- **Notes & fingerings** – pick any written note from Si♭3 to Fa6; the 3D sax presses the keys (with a fingertip animation) and a hands panel says which finger does what. Plays the real pitch for alto (E♭) or tenor (B♭). Includes a note-reading quiz.
- **Songs** – public-domain melodies and exercises, easiest first, with a scrolling staff, playback, tempo, count-in, loop and step mode.
- **Popular songs** – famous sax songs from Argentina and the US, ordered by difficulty (metadata only, since they're copyrighted).
- **Import** – type notes (`Sol4:1 La4:0.5 r:1`, works without the API), upload MusicXML/MXL, or a photo/PDF that Claude transcribes (both through the API). Handles transposition from concert pitch, B♭ or E♭ parts. Imports are saved in the browser.

## Run locally

```bash
# API (http://localhost:5080)
cd api/src/Saxofon.Api
ANTHROPIC_API_KEY=sk-ant-... dotnet run   # the key is optional; without it photo import is off

# Web (http://localhost:3000)
cd web
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL=http://localhost:5080
# or go through Next on one origin: NEXT_PUBLIC_API_URL=/backend and API_PROXY_URL=http://localhost:5080
npm install
npm run dev
```

Tests: `cd api && dotnet test`. Lint/build: `cd web && npm run lint && npm run build`.

## API

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/health` | | `{ status: "ok" }` |
| GET | `/api/import/capabilities` | | which import methods are on |
| POST | `/api/import/musicxml` | multipart `file` (.musicxml/.xml/.mxl) | `{ title, timeSignature, tempo, notes: [{ midi, beats }], warnings }` |
| POST | `/api/import/image` | multipart `files` (JPEG/PNG/WebP/PDF, up to 5) | same; rate-limited to 10/hour per IP |

Pitches are returned exactly as written on the sheet; the web app transposes for the player's sax.

Environment variables:

- `ALLOWED_ORIGINS` – comma-separated origins allowed by CORS (your Vercel URL).
- `ANTHROPIC_API_KEY` – optional; enables photo/PDF transcription (uses `claude-opus-5-5`).

## Deploy

### Web → Vercel

Import the repository in Vercel, set **Root Directory** to `web`, and add `NEXT_PUBLIC_API_URL` once the API is live (then redeploy, since it is read at build time). Until then everything works except MusicXML and photo import.

### API → VPS (DigitalOcean droplet)

```bash
git clone <this repo> && cd saxofon-paso-a-paso/api
cp .env.example .env    # set ALLOWED_ORIGINS and, optionally, ANTHROPIC_API_KEY
docker compose up -d --build
```

The container listens on `127.0.0.1:8080`. Put a reverse proxy with HTTPS in front, for example Caddy:

```
api.example.com {
    reverse_proxy 127.0.0.1:8080
}
```

The browser calls the API directly, so it must be served over HTTPS for the Vercel site to reach it.
