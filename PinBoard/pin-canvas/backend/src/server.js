import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieSession from 'cookie-session'
import crypto from 'node:crypto'
import {
  buildAuthorizeUrl,
  exchangeCodeForToken,
  listBoards,
  listBoardPins
} from './pinterestClient.js'

const {
  PINTEREST_CLIENT_ID,
  PINTEREST_CLIENT_SECRET,
  PINTEREST_REDIRECT_URI,
  FRONTEND_URL = 'http://localhost:5173',
  SESSION_SECRET = 'dev-secret-change-me',
  NODE_ENV = 'development',
  PORT = 4000
} = process.env

const app = express()
const isProd = NODE_ENV === 'production'

// Lets the frontend call this API directly (credentials included) even
// when it's NOT going through the Vite dev proxy — e.g. if you open the
// frontend on a different port, or once it's deployed separately from
// the backend.
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true
  })
)

app.use(
  cookieSession({
    name: 'pin-canvas-session',
    keys: [SESSION_SECRET],
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    sameSite: isProd ? 'none' : 'lax', // 'none' needed for real cross-site use in prod
    secure: isProd // 'none' cookies require secure:true, which needs HTTPS
  })
)

function requireEnv(res) {
  if (!PINTEREST_CLIENT_ID || !PINTEREST_CLIENT_SECRET || !PINTEREST_REDIRECT_URI) {
    res.status(500).json({
      error:
        'Pinterest app credentials are not configured. Copy backend/.env.example to backend/.env and fill in PINTEREST_CLIENT_ID / PINTEREST_CLIENT_SECRET / PINTEREST_REDIRECT_URI.'
    })
    return false
  }
  return true
}

// Step 1: send the user to Pinterest's consent screen
app.get('/auth/pinterest', (req, res) => {
  if (!requireEnv(res)) return

  const state = crypto.randomBytes(16).toString('hex')
  req.session.oauthState = state

  const url = buildAuthorizeUrl({
    clientId: PINTEREST_CLIENT_ID,
    redirectUri: PINTEREST_REDIRECT_URI,
    state
  })
  res.redirect(url)
})

// Step 2: Pinterest redirects back here with ?code=...&state=...
app.get('/auth/pinterest/callback', async (req, res) => {
  if (!requireEnv(res)) return

  const { code, state, error } = req.query

  if (error) {
    return res.redirect(`${FRONTEND_URL}/?auth_error=${encodeURIComponent(error)}`)
  }
  if (!state || state !== req.session.oauthState) {
    return res.redirect(`${FRONTEND_URL}/?auth_error=state_mismatch`)
  }

  try {
    const token = await exchangeCodeForToken({
      clientId: PINTEREST_CLIENT_ID,
      clientSecret: PINTEREST_CLIENT_SECRET,
      redirectUri: PINTEREST_REDIRECT_URI,
      code
    })

    // For a real app, store refresh_token + expiry against a user record
    // instead of the cookie session. This is enough to get the prototype
    // working end-to-end.
    req.session.accessToken = token.access_token
    req.session.oauthState = null

    res.redirect(`${FRONTEND_URL}/?connected=1`)
  } catch (err) {
    console.error(err)
    res.redirect(`${FRONTEND_URL}/?auth_error=token_exchange_failed`)
  }
})

app.get('/auth/status', (req, res) => {
  res.json({ connected: Boolean(req.session.accessToken) })
})

app.post('/auth/logout', (req, res) => {
  req.session = null
  res.json({ ok: true })
})

function requireAuth(req, res, next) {
  if (!req.session.accessToken) {
    return res.status(401).json({ error: 'Not connected to Pinterest yet.' })
  }
  next()
}

app.get('/api/boards', requireAuth, async (req, res) => {
  try {
    const boards = await listBoards(req.session.accessToken)
    res.json({ boards })
  } catch (err) {
    console.error(err)
    res.status(502).json({ error: err.message })
  }
})

app.get('/api/boards/:boardId/pins', requireAuth, async (req, res) => {
  try {
    const pins = await listBoardPins(req.session.accessToken, req.params.boardId)
    res.json({ pins })
  } catch (err) {
    console.error(err)
    res.status(502).json({ error: err.message })
  }
})

app.listen(PORT, () => {
  console.log(`Pin Canvas backend listening on http://localhost:${PORT}`)
})
