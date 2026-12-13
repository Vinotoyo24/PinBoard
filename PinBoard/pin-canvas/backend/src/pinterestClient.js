// Thin wrapper around the parts of Pinterest API v5 we need:
// - OAuth authorization URL + token exchange
// - listing the authorized user's boards
// - listing pins on a board
//
// Docs: https://developers.pinterest.com/docs/api/v5/

const AUTH_BASE = 'https://www.pinterest.com/oauth'
const API_BASE = 'https://api.pinterest.com/v5'

const SCOPES = ['boards:read', 'pins:read', 'user_accounts:read'].join(',')

export function buildAuthorizeUrl({ clientId, redirectUri, state }) {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: SCOPES,
    state
  })
  return `${AUTH_BASE}/?${params.toString()}`
}

export async function exchangeCodeForToken({ clientId, clientSecret, redirectUri, code }) {
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')

  const res = await fetch(`${API_BASE}/oauth/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${basicAuth}`
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri
    })
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Pinterest token exchange failed (${res.status}): ${text}`)
  }

  return res.json() // { access_token, refresh_token, scope, expires_in, ... }
}

async function pinterestGet(path, accessToken) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Pinterest API error on ${path} (${res.status}): ${text}`)
  }
  return res.json()
}

export async function listBoards(accessToken) {
  const data = await pinterestGet('/boards?page_size=100', accessToken)
  return (data.items || []).map((b) => ({
    id: b.id,
    name: b.name,
    description: b.description,
    pinCount: b.pin_count,
    privacy: b.privacy
  }))
}

export async function listBoardPins(accessToken, boardId) {
  const pins = []
  let bookmark = null

  do {
    const qs = new URLSearchParams({ page_size: '100' })
    if (bookmark) qs.set('bookmark', bookmark)
    const data = await pinterestGet(`/boards/${boardId}/pins?${qs.toString()}`, accessToken)

    for (const p of data.items || []) {
      const image = p.media?.images?.['600x'] || p.media?.images?.original
      if (!image) continue
      pins.push({
        id: p.id,
        title: p.title || p.description || 'Untitled pin',
        link: p.link || `https://pinterest.com/pin/${p.id}`,
        board: boardId,
        image: {
          url: image.url,
          width: image.width,
          height: image.height
        }
      })
    }

    bookmark = data.bookmark || null
  } while (bookmark)

  return pins
}
