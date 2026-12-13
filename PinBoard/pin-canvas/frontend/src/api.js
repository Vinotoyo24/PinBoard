// Talks to the backend. In dev these are relative paths, proxied by Vite
// (see vite.config.js) to http://localhost:4000 so cookies/session just work.

async function getJSON(path) {
  const res = await fetch(path, { credentials: 'same-origin' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request to ${path} failed (${res.status})`)
  }
  return data
}

export function connectPinterest() {
  // Full page navigation — this has to leave the SPA since it ends on
  // Pinterest's own consent screen.
  window.location.href = '/auth/pinterest'
}

export async function getAuthStatus() {
  const data = await getJSON('/auth/status')
  return Boolean(data.connected)
}

export async function logout() {
  await fetch('/auth/logout', { method: 'POST', credentials: 'same-origin' })
}

export async function listBoards() {
  const data = await getJSON('/api/boards')
  return data.boards || []
}

export async function listBoardPins(boardId) {
  const data = await getJSON(`/api/boards/${encodeURIComponent(boardId)}/pins`)
  return data.pins || []
}
