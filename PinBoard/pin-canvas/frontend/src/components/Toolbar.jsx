import React, { useState } from 'react'

const wrapStyle = {
  position: 'absolute',
  top: 16,
  left: 16,
  zIndex: 10,
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  fontFamily: 'system-ui, sans-serif',
  width: 280
}

const pillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
  background: '#5b7c8d',
  color: '#eef2f5',
  border: 'none',
  borderRadius: 999,
  padding: '10px 10px 10px 18px',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  width: 'fit-content'
}

const pinterestDot = {
  width: 26,
  height: 26,
  borderRadius: '50%',
  background: '#e60023',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'white',
  fontSize: 14,
  fontWeight: 700,
  flexShrink: 0
}

const panelStyle = {
  background: '#5b7c8d',
  borderRadius: 16,
  color: '#eef2f5',
  overflow: 'hidden'
}

const panelHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '12px 16px',
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer'
}

const boardGridStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 8,
  padding: '0 12px 12px'
}

const boardCardStyle = (isSelected) => ({
  background: '#dfe6ea',
  borderRadius: 8,
  overflow: 'hidden',
  cursor: 'pointer',
  border: isSelected ? '2px solid #3b82f6' : '2px solid transparent',
  textAlign: 'left'
})

const boardNameStyle = {
  background: '#c7d1d7',
  color: '#20242b',
  fontSize: 11,
  fontWeight: 700,
  padding: '4px 8px',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis'
}

function boardThumbColors(seed) {
  // deterministic-ish pastel pair from the board id/name so each board
  // card looks a little different without needing a real cover image
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  const hue = hash % 360
  return {
    sky: `hsl(${hue}, 55%, 85%)`,
    ground: `hsl(${(hue + 70) % 360}, 45%, 60%)`
  }
}

function BoardThumb({ board }) {
  const { sky, ground } = boardThumbColors(board.id || board.name)
  return (
    <div style={{ position: 'relative', height: 56, background: sky }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%', background: ground }} />
    </div>
  )
}

export default function Toolbar({
  status, // 'loading' | 'disconnected' | 'connected'
  boards,
  selectedBoardId,
  onConnect,
  onSelectBoard,
  onLogout,
  error,
  themeName,
  onToggleTheme
}) {
  const [expanded, setExpanded] = useState(true)

  return (
    <div style={wrapStyle}>
      <button style={pillStyle} onClick={status === 'connected' ? onLogout : onConnect}>
        <span>{status === 'connected' ? 'connected to' : 'connect to'}</span>
        <span style={pinterestDot}>P</span>
      </button>

      <button style={pillStyle} onClick={onToggleTheme}>
        <span>{themeName === 'dark' ? 'dark mode' : 'light mode'}</span>
        <span style={{ ...pinterestDot, background: themeName === 'dark' ? '#2b3340' : '#f4c95d', color: themeName === 'dark' ? '#eef2f5' : '#3a2e00' }}>
          {themeName === 'dark' ? '🌙' : '☀️'}
        </span>
      </button>

      {status === 'loading' && (
        <div style={{ ...panelStyle, padding: 12, fontSize: 13 }}>Checking connection…</div>
      )}

      {status === 'disconnected' && (
        <div style={{ ...panelStyle, padding: 12, fontSize: 12, opacity: 0.9 }}>
          Showing sample pins — connect your Pinterest account to load a real board.
        </div>
      )}

      {status === 'connected' && (
        <div style={panelStyle}>
          <div style={panelHeaderStyle} onClick={() => setExpanded((v) => !v)}>
            <span>Select Mood Board</span>
            <span style={{ transform: expanded ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.15s' }}>
              ▲
            </span>
          </div>
          {expanded && (
            <div style={boardGridStyle}>
              {boards.length === 0 && (
                <div style={{ gridColumn: '1 / -1', fontSize: 12, opacity: 0.85, padding: '4px 4px 10px' }}>
                  No boards found on this account yet.
                </div>
              )}
              {boards.map((b) => (
                <button
                  key={b.id}
                  style={boardCardStyle(b.id === selectedBoardId)}
                  onClick={() => onSelectBoard(b.id)}
                  title={`${b.name} (${b.pinCount ?? '?'} pins)`}
                >
                  <div style={boardNameStyle}>{b.name}</div>
                  <BoardThumb board={b} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {error && (
        <div style={{ ...panelStyle, background: '#6b3838', padding: 10, fontSize: 12 }}>{error}</div>
      )}

      <div style={{ fontSize: 11, color: '#c7ced6', padding: '0 4px' }}>
        Scroll to zoom · drag background to pan · click a pin to select, drag its corners to resize
      </div>
    </div>
  )
}
