// Pinterest -> Pin Canvas import script.
//
// WHY THIS EXISTS: Pin Canvas is a static site with no server of its own.
// Pinterest's API does not send CORS headers on its data endpoints, so a
// browser (any browser, on any site) is blocked from calling it directly —
// that's not something a frontend code change can work around. A script
// run from a terminal isn't a browser, so it isn't subject to that
// restriction, which makes this the simplest way to pull your boards in
// without standing up and paying for a backend.
//
// WHAT IT DOES: asks for a Pinterest access token (typed into THIS
// terminal only — it is never written to a file, never committed, and
// never leaves your machine except to talk to Pinterest's and Firebase's
// own APIs), lets you pick one of your boards, and writes its pins into
// the same Firestore 'pins' collection the phone/viewer/canvas pages all
// share — so imported pins show up on every device's board automatically.
//
// ONE-TIME SETUP: from this `scripts` folder, run `npm install`.
// THEN RUN: `node pinterest-import.mjs`

import readline from 'node:readline';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

// Same (non-secret) config used by cloud-moodboard/firebase-config.js —
// a Firebase web config is meant to be public; what protects the data is
// the Firestore security rules, not hiding this object.
const firebaseConfig = {
  apiKey: 'AIzaSyCqYYsEM2t68FKSUX5M82COcEuSSrt0sjE',
  authDomain: 'pinboardbase.firebaseapp.com',
  projectId: 'pinboardbase',
  storageBucket: 'pinboardbase.firebasestorage.app',
  messagingSenderId: '315658518570',
  appId: '1:315658518570:web:582b32fb39658e43dd0353'
};

const DEFAULT_WIDTH = 260;
const DEFAULT_HEIGHT = 190;

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function pinterestFetch(path, token) {
  const res = await fetch(`https://api.pinterest.com/v5/${path}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json()).message || ''; } catch { /* ignore */ }
    throw new Error(`Pinterest returned ${res.status}${detail ? ' — ' + detail : ''}`);
  }
  return res.json();
}

async function fetchAllPages(path, token) {
  let items = [];
  let bookmark;
  for (let page = 0; page < 20; page++) { // safety cap: 20 pages (~2000 items)
    const qs = bookmark ? `&bookmark=${encodeURIComponent(bookmark)}` : '';
    const data = await pinterestFetch(`${path}?page_size=100${qs}`, token);
    items = items.concat(data.items || []);
    bookmark = data.bookmark;
    if (!bookmark) break;
  }
  return items;
}

function pickPinImage(pin) {
  const images = pin.media && pin.media.images;
  if (!images) return '';
  for (const key of ['600x', '400x300', '1200x', 'originals', '150x150']) {
    if (images[key] && images[key].url) return images[key].url;
  }
  const first = Object.values(images)[0];
  return (first && first.url) || '';
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.log('Pin Canvas — Pinterest import\n');
  const token = (await ask(rl, 'Paste your Pinterest access token: ')).trim();
  if (!token) {
    console.log('No token entered — stopping.');
    rl.close();
    return;
  }

  console.log('\nLoading your boards…');
  let boards;
  try {
    boards = await fetchAllPages('boards', token);
  } catch (err) {
    console.error(`\nCould not load boards: ${err.message}`);
    rl.close();
    return;
  }
  if (!boards.length) {
    console.log('No boards found on this account.');
    rl.close();
    return;
  }

  console.log('');
  boards.forEach((b, i) => {
    console.log(`  [${i + 1}] ${b.name || '(untitled board)'} — ${b.pin_count ?? '?'} pins`);
  });
  const pick = (await ask(rl, '\nWhich board number do you want to import? ')).trim();
  const board = boards[Number(pick) - 1];
  if (!board) {
    console.log('Not a valid number — stopping.');
    rl.close();
    return;
  }

  console.log(`\nLoading pins from "${board.name}"…`);
  let pins;
  try {
    pins = await fetchAllPages(`boards/${board.id}/pins`, token);
  } catch (err) {
    console.error(`Could not load pins: ${err.message}`);
    rl.close();
    return;
  }
  console.log(`Found ${pins.length} pins. Connecting to the shared board…`);

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  await signInAnonymously(auth);
  const db = getFirestore(app);

  const cols = Math.max(1, Math.ceil(Math.sqrt(pins.length)));
  const spacingX = DEFAULT_WIDTH + 40;
  const spacingY = DEFAULT_HEIGHT + 40;
  let added = 0, skipped = 0;

  for (let i = 0; i < pins.length; i++) {
    const pin = pins[i];
    const image = pickPinImage(pin);
    if (!image) { skipped++; continue; }
    const col = i % cols;
    const row = Math.floor(i / cols);
    try {
      await addDoc(collection(db, 'pins'), {
        url: pin.link || `https://www.pinterest.com/pin/${pin.id}/`,
        title: pin.title || pin.description || '(untitled pin)',
        image,
        x: col * spacingX,
        y: row * spacingY,
        width: DEFAULT_WIDTH,
        height: DEFAULT_HEIGHT,
        expanded: false,
        createdAt: serverTimestamp()
      });
      added++;
      process.stdout.write(`\r  imported ${added}/${pins.length}`);
    } catch (err) {
      console.error(`\nCould not write a pin: ${err.message}`);
    }
  }

  console.log(`\n\nDone — imported ${added} pin(s)${skipped ? `, skipped ${skipped} with no image` : ''}.`);
  console.log('Open the canvas (or viewer) and hit "Fit" — they should all be there.');
  rl.close();
}

main();
