import React, { useMemo } from 'react'
import { Rect } from 'react-konva'

const TILE_SIZE = 40
const SPAN = 40000 // big enough that panning/zooming never visibly runs out

export default function GridBackground({ color }) {
  const pattern = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = TILE_SIZE
    canvas.height = TILE_SIZE
    const ctx = canvas.getContext('2d')
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0.5, 0)
    ctx.lineTo(0.5, TILE_SIZE)
    ctx.moveTo(0, 0.5)
    ctx.lineTo(TILE_SIZE, 0.5)
    ctx.stroke()
    return canvas
  }, [color])

  return (
    <Rect
      x={-SPAN / 2}
      y={-SPAN / 2}
      width={SPAN}
      height={SPAN}
      fillPatternImage={pattern}
      fillPatternRepeat="repeat"
      listening={false}
    />
  )
}
