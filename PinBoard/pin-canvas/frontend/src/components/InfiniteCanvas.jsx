import React, { useRef, useState, useCallback, useEffect } from 'react'
import { Stage, Layer, Transformer } from 'react-konva'
import PinCard from './PinCard.jsx'
import GridBackground from './GridBackground.jsx'

const MIN_SCALE = 0.15
const MAX_SCALE = 3
const MIN_PIN_SIZE = 80

function getDistance(p1, p2) {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y)
}
function getCenter(p1, p2) {
  return { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }
}

export default function InfiniteCanvas({ pins, width, height, theme }) {
  const stageRef = useRef(null)
  const transformerRef = useRef(null)
  const shapeRefs = useRef({})
  // two-finger pinch-zoom bookkeeping (touch only — Konva's own draggable/
  // Transformer already handle single-finger drag and resize on touch)
  const lastPinchCenter = useRef(null)
  const lastPinchDist = useRef(0)

  const [stage, setStage] = useState({ x: 0, y: 0, scale: 1 })
  const [positions, setPositions] = useState(() =>
    Object.fromEntries(pins.map((p) => [p.id, { x: p.x, y: p.y }]))
  )
  const [dimensions, setDimensions] = useState(() =>
    Object.fromEntries(pins.map((p) => [p.id, { width: p.width, height: p.height }]))
  )
  const [expandedMap, setExpandedMap] = useState({})
  const [selectedId, setSelectedId] = useState(null)

  // Keep the Transformer's handles attached to whichever pin is selected.
  useEffect(() => {
    const transformer = transformerRef.current
    if (!transformer) return
    const node = selectedId ? shapeRefs.current[selectedId] : null
    transformer.nodes(node ? [node] : [])
    transformer.getLayer()?.batchDraw()
  }, [selectedId])

  const handleWheel = useCallback((e) => {
    e.evt.preventDefault()
    const stageNode = stageRef.current
    const oldScale = stage.scale
    const pointer = stageNode.getPointerPosition()

    const mousePointTo = {
      x: (pointer.x - stage.x) / oldScale,
      y: (pointer.y - stage.y) / oldScale
    }

    const direction = e.evt.deltaY > 0 ? -1 : 1
    const scaleBy = 1.08
    let newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy
    newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale))

    setStage({
      scale: newScale,
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale
    })
  }, [stage])

  const handleTouchMove = useCallback((e) => {
    const touch1 = e.evt.touches[0]
    const touch2 = e.evt.touches[1]
    const stageNode = stageRef.current
    if (!touch1 || !touch2 || !stageNode) return

    e.evt.preventDefault()
    // a second finger means a pinch, not a stage drag — stop any drag the
    // first finger may have started so the two gestures don't fight
    if (stageNode.isDragging()) stageNode.stopDrag()

    const p1 = { x: touch1.clientX, y: touch1.clientY }
    const p2 = { x: touch2.clientX, y: touch2.clientY }

    if (!lastPinchCenter.current) {
      lastPinchCenter.current = getCenter(p1, p2)
      lastPinchDist.current = getDistance(p1, p2)
      return
    }

    const newCenter = getCenter(p1, p2)
    const newDist = getDistance(p1, p2)

    const pointTo = {
      x: (newCenter.x - stage.x) / stage.scale,
      y: (newCenter.y - stage.y) / stage.scale
    }

    let newScale = stage.scale * (newDist / lastPinchDist.current)
    newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale))

    // also carry through any panning motion of the pinch midpoint itself
    const dx = newCenter.x - lastPinchCenter.current.x
    const dy = newCenter.y - lastPinchCenter.current.y

    setStage({
      scale: newScale,
      x: newCenter.x - pointTo.x * newScale + dx,
      y: newCenter.y - pointTo.y * newScale + dy
    })

    lastPinchDist.current = newDist
    lastPinchCenter.current = newCenter
  }, [stage])

  const handleTouchEnd = useCallback(() => {
    lastPinchCenter.current = null
    lastPinchDist.current = 0
  }, [])

  const handleDragEnd = useCallback((id, x, y) => {
    setPositions((prev) => ({ ...prev, [id]: { x, y } }))
  }, [])

  const handleTransformEnd = useCallback((id, node) => {
    const scaleX = node.scaleX()
    const scaleY = node.scaleY()

    setDimensions((prev) => {
      const current = prev[id]
      const newWidth = Math.max(MIN_PIN_SIZE, current.width * scaleX)
      const newHeight = Math.max(MIN_PIN_SIZE, current.height * scaleY)
      return { ...prev, [id]: { width: newWidth, height: newHeight } }
    })
    setPositions((prev) => ({ ...prev, [id]: { x: node.x(), y: node.y() } }))

    // the shape itself only ever reports its scale; the real size lives in
    // our own state, so reset the node back to scale 1 to avoid compounding
    node.scaleX(1)
    node.scaleY(1)
  }, [])

  const handleToggleExpand = useCallback((id) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }))
  }, [])

  return (
    <Stage
      ref={stageRef}
      width={width}
      height={height}
      draggable
      x={stage.x}
      y={stage.y}
      scaleX={stage.scale}
      scaleY={stage.scale}
      onWheel={handleWheel}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onClick={(e) => {
        if (e.target === e.target.getStage()) setSelectedId(null)
      }}
      onDragEnd={(e) => {
        // only update pan offset when the STAGE itself was dragged,
        // not a pin card bubbling up
        if (e.target === e.target.getStage()) {
          setStage((s) => ({ ...s, x: e.target.x(), y: e.target.y() }))
        }
      }}
    >
      <Layer>
        <GridBackground color={theme.grid} />
        {pins.map((pin) => (
          <PinCard
            key={pin.id}
            pin={{
              ...pin,
              ...positions[pin.id],
              ...dimensions[pin.id],
              expanded: Boolean(expandedMap[pin.id])
            }}
            theme={theme}
            draggable
            groupRef={(node) => { shapeRefs.current[pin.id] = node }}
            onDragEnd={handleDragEnd}
            onSelect={setSelectedId}
            onTransformEnd={handleTransformEnd}
            onToggleExpand={handleToggleExpand}
          />
        ))}
        <Transformer
          ref={transformerRef}
          rotateEnabled={false}
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          borderDash={[6, 6]}
          borderStroke="#3b82f6"
          anchorStroke="#5b7c8d"
          anchorFill="#8fa7b3"
          anchorSize={20}
          anchorCornerRadius={10}
          keepRatio={false}
        />
      </Layer>
    </Stage>
  )
}
