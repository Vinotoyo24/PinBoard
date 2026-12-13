# Pin Canvas

Pull in your own Pinterest board's pins and browse them on an infinite,
pannable/zoomable canvas instead of Pinterest's fixed grid.

Current state: a working prototype. The canvas renders and works today
using sample placeholder images (`frontend/src/data/samplePins.js`). The
backend is wired for real Pinterest OAuth + board/pin fetching, but needs
your own Pinterest developer app credentials to actually connect.

## How it works

1. **Frontend** (`/frontend`) — React + `react-konva`. Renders pins as
   draggable cards on a `Stage` that can be panned (drag background) and
   zoomed (scroll wheel). Auto-arranges pins into a masonry-style layout
   on load (`src/layout.js`).
2. **Backend** (`/backend`) — Express server that:
   - Sends the user to Pinterest's OAuth consent screen
   - Exchanges the returned code for an access token
   - Fetches the user's own boards (`GET /api/boards`) and a board's pins
     (`GET /api/boards/:boardId/pins`) using that token
   - Keeps the token in a signed cookie session (fine for a prototype;
     swap for a real user/token store before this goes beyond one user)

Only boards/pins belonging to whoever authorizes the app are ever
accessed — this does not scrape or read other people's public boards.

## Setup

### 1. Register a Pinterest developer app

- Go to https://developers.pinterest.com/apps/ and create an app
- You'll need a verified domain (for local dev, Pinterest's dashboard
  still lets you add `http://localhost:4000/auth/pinterest/callback` as
  a redirect URI under Trial access)
- Copy the App ID and App Secret
- Your app starts on **Trial access** — fine for testing with your own
  Pinterest account; you'd need to apply for Standard access (with a
  demo video) before other people could connect their accounts

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
# edit .env: paste in PINTEREST_CLIENT_ID and PINTEREST_CLIENT_SECRET
npm install
npm run dev
```

Backend runs at http://localhost:4000

### 3. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173 — open it and you'll see the
canvas with sample pins immediately (no login needed for this part yet).

### 4. Connect your Pinterest account

Visit http://localhost:4000/auth/pinterest directly in your browser to
start the OAuth flow (the frontend doesn't have a "Connect" button wired
up yet — see Next steps). After approving, you'll be redirected back and
`http://localhost:4000/auth/status` should report `{"connected": true}`.

## Cloud-synced mood board (`/cloud-moodboard`)

A separate, simpler pair of static pages for cross-device use without any
of the above backend: add pins from your phone, see them live on your
iPad. No build step — just static HTML/JS hosted on GitHub Pages,
backed by a free Firebase project for the shared data.

- **`add.html`** — a quick-entry page (meant for your phone): paste a
  link, it fetches a preview image and pushes it straight to a shared
  Firestore collection.
- **`viewer.html`** — the full infinite canvas (meant for your iPad):
  subscribes to that same Firestore collection in real time, so pins you
  add from your phone appear immediately, no refresh needed. Dragging,
  resizing and expanding a card here saves back to Firestore too, so your
  layout persists and syncs the same way.
- **`firebase-config.js`** — shared Firebase setup both pages import.

Pan position, zoom level and dark/light theme stay local to each device
(they're viewing preferences, not board data) — only the pins themselves
are shared.

### Setting up the free Firebase project

1. Go to https://console.firebase.google.com, sign in, and create a new
   project (name doesn't matter, and you can decline Google Analytics).
2. In the project, go to **Build → Firestore Database → Create database**.
   Start in **production mode** (we'll set rules below), pick any region.
3. Still in Firestore, go to the **Rules** tab and replace the contents
   with:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /pins/{pinId} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```
   Click **Publish**. This means only a signed-in client can read/write —
   see the anonymous-auth note below for what "signed in" means here.
4. Go to **Build → Authentication → Get started**, and under
   **Sign-in method**, enable **Anonymous**. This lets both pages quietly
   sign in without showing you a login screen — it's just enough identity
   for the Firestore rule above to let requests through, so a random
   stranger who finds your URL can't read or write your board.
5. Go to **Project settings** (gear icon, top left) → scroll to
   **Your apps** → click the **Web** icon (`</>`) → register an app
   (any nickname) → it shows you a `firebaseConfig` object.
6. Open `cloud-moodboard/firebase-config.js` and paste your actual values
   over the `PASTE_YOUR_...` placeholders. These values are not secret —
   they're meant to ship inside the page; the Firestore rules are what
   actually protect the data.
7. Upload the whole `cloud-moodboard/` folder to your GitHub repo (keep
   all three files together in the same folder) and make sure it's
   covered by your GitHub Pages source. Then:
   - On your phone, open `.../cloud-moodboard/add.html`
   - On your iPad, open `.../cloud-moodboard/viewer.html`

Add something from your phone and it should appear on the iPad within a
second or two, no refresh.

### Known limitations

- Preview images come from `api.microlink.io`'s free tier, which is
  rate-limited (HTTP 429 if you add several links in quick succession) —
  `add.html` retries once automatically before giving up and telling you
  to wait a bit.
- There's no real login — anonymous auth means "any device with the URL
  can read/write", which is fine for personal use across your own
  devices but isn't meant to hold anything sensitive.
- Firebase's free (Spark) tier has daily read/write quotas — generous
  for personal use, but worth knowing if you ever see quota-exceeded
  errors in the sync badge.

## Next steps (not built yet)

- [ ] "Connect Pinterest" button + board picker in the frontend UI
- [ ] Replace `samplePins.js` with a real fetch to `/api/boards/:id/pins`
      once connected
- [ ] Persist tokens somewhere durable (not just a cookie) if this needs
      to support more than one browser session per user
- [ ] Decide on the differentiator: free-form grouping/annotations,
      export as image, multi-board merge, etc.
- [ ] Apply for Pinterest Standard API access before other real users
      can connect their own accounts
