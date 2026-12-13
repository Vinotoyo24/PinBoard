import React, { useState } from 'react'
import { Group, Rect, Image as KonvaImage, Text, Line } from 'react-konva'
import useImage from 'use-image'

const META_HEIGHT = 44

export default function PinCard({ pin, theme, draggable, onDragEnd, onSelect, groupRef, onTransformEnd, onToggleExpand }) {
  const [img] = useImage(pin.image.url, 'anonymous')
  const [hovered, setHovered] = useState(false)

  const expanded = Boolean(pin.expanded)
  const totalHeight = pin.height + (expanded ? META_HEIGHT : 0)
  const showChevron = hovered || expanded

  return (
    <Group
      ref={groupRef}
      x={pin.x}
      y={pin.y}
      width={pin.width}
      height={totalHeight}
      draggable={draggable}
      onClick={() => onSelect?.(pin.id)}
      onTap={() => onSelect?.(pin.id)}
      onMouseEnter={(e) => {
        setHovered(true)
        e.target.getStage().container().style.cursor = 'grab'
      }}
      onMouseLeave={(e) => {
        setHovered(false)
        e.target.getStage().container().style.cursor = 'default'
      }}
      onDragEnd={(e) => onDragEnd?.(pin.id, e.target.x(), e.target.y())}
      onTransformEnd={(e) => onTransformEnd?.(pin.id, e.target)}
    >
      <Rect
        width={pin.width}
        height={totalHeight}
        fill={theme.cardBg}
        cornerRadius={12}
        shadowColor="black"
        shadowBlur={10}
        shadowOpacity={0.35}
        shadowOffsetY={4}
      />
      {img && (
        <KonvaImage
          image={img}
          width={pin.width}
          height={pin.height}
          cornerRadius={expanded ? [12, 12, 0, 0] : 12}
        />
      )}

      {expanded && (
        <>
          <Text
            text={pin.title}
            x={10}
            y={pin.height + 6}
            width={pin.width - 20}
            fontSize={13}
            fontStyle="600"
            fill={theme.cardTitle}
            wrap="word"
            height={20}
            ellipsis
          />
          <Text
            text={pin.link}
            x={10}
            y={pin.height + 26}
            width={pin.width - 20}
            fontSize={11}
            fill={theme.cardSub}
            ellipsis
            wrap="none"
          />
        </>
      )}

      {showChevron && (
        <Group
          x={pin.width / 2 - 10}
          y={pin.height - 22}
          onClick={(e) => {
            e.cancelBubble = true
            onToggleExpand?.(pin.id)
          }}
          onTap={(e) => {
            e.cancelBubble = true
            onToggleExpand?.(pin.id)
          }}
        >
          <Rect width={20} height={20} cornerRadius={10} fill="rgba(0,0,0,0.55)" />
          <Line
            points={expanded ? [5, 12, 10, 7, 15, 12] : [5, 8, 10, 13, 15, 8]}
            stroke="white"
            strokeWidth={2}
            lineCap="round"
            lineJoin="round"
          />
        </Group>
      )}
    </Group>
  )
}
