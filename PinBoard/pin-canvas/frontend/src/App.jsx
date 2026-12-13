import React, { useEffect, useState, useCallback } from 'react'
import InfiniteCanvas from './components/InfiniteCanvas.jsx'
import Toolbar from './components/Toolbar.jsx'
import { samplePins } from './data/samplePins.js'
import { layoutPins } from './layout.js'
import { connectPinterest, getAuthStatus, listBoards, listBoardPins, logout } from './api.js'
import { THEMES, loadTheme, saveTheme } from './theme.js'

function readQueryFlags() {
  const params = new URLSearchParams(window.location.search)
  return {
    connected: params.get('connected') === '1',
    authError: params.get('auth_error')
  }
}

export default function App() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight })

  // 'loading' | 'disconnected' | 'connected'
  const [status, setStatus] = useState('loading')
  const [boards, setBoards] = useState([])
  const [selectedBoardId, setSelectedBoardId] = useState(null)
  const [pins, setPins] = useState(() => layoutPins(samplePins))
  const [error, setError] = useState(null)
  const [themeName, setThemeName] = useState(() => loadTheme())
  const theme = THEMES[themeName]

  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // keep the page background (outside the Konva canvas itself) in sync
  useEffect(() => {
    document.body.style.background = theme.bg
  }, [theme])

  const handleToggleTheme = useCallback(() => {
    setThemeName((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      saveTheme(next)
      return next
    })
  }, [])

  // On load: check if we just came back from the OAuth redirect, then
  // check real connection status regardless (covers refreshes too).
  useEffect(() => {
    const { authError } = readQueryFlags()
    if (authError) {
      setError(`Pinterest connection failed (${authError}). Try connecting again.`)
    }
    // clean the query string so refreshing doesn't re-trigger this
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname)
    }

    getAuthStatus()
      .then((connected) => setStatus(connected ? 'connected' : 'disconnected'))
      .catch(() => setStatus('disconnected'))
  }, [])

  // Once connected, load the board list
  useEffect(() => {
    if (status !== 'connected') return
    listBoards()
      .then((list) => {
        setBoards(list)
        setError(null)
      })
      .catch((err) => setError(err.message))
  }, [status])

  const handleSelectBoard = useCallback((boardId) => {
    setSelectedBoardId(boardId)
    setError(null)
    listBoardPins(boardId)
      .then((realPins) => {
        if (realPins.length === 0) {
          setError('That board has no pins (or none Pinterest will return via the API yet).')
          return
        }
        setPins(layoutPins(realPins))
      })
      .catch((err) => setError(err.message))
  }, [])

  const handleLogout = useCallback(() => {
    logout().then(() => {
      setStatus('disconnected')
      setBoards([])
      setSelectedBoardId(null)
      setPins(layoutPins(samplePins))
    })
  }, [])

  return (
    <div style={{ position: 'relative' }}>
      <Toolbar
        status={status}
        boards={boards}
        selectedBoardId={selectedBoardId}
        onConnect={connectPinterest}
        onSelectBoard={handleSelectBoard}
        onLogout={handleLogout}
        error={error}
        themeName={themeName}
        onToggleTheme={handleToggleTheme}
      />
      <InfiniteCanvas pins={pins} width={size.width} height={size.height} theme={theme} />
    </div>
  )
}
