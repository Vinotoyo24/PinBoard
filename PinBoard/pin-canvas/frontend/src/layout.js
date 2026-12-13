// Auto-arrange pins onto the infinite canvas.
// Simple masonry-ish column layout, scattered across a grid of columns,
// so the canvas doesn't look like a rigid spreadsheet but also doesn't
// require real collision detection for v1.

const COLUMN_WIDTH = 320
const GUTTER = 24

export function layoutPins(pins, columns = 6) {
  const columnHeights = new Array(columns).fill(0)

  return pins.map((pin) => {
    // place each pin in the currently-shortest column
    let col = 0
    for (let c = 1; c < columns; c++) {
      if (columnHeights[c] < columnHeights[col]) col = c
    }

    const displayWidth = COLUMN_WIDTH - GUTTER
    const scale = displayWidth / pin.image.width
    const displayHeight = pin.image.height * scale

    const x = col * COLUMN_WIDTH + GUTTER / 2
    const y = columnHeights[col] + GUTTER / 2

    columnHeights[col] += displayHeight + GUTTER

    return {
      ...pin,
      x,
      y,
      width: displayWidth,
      height: displayHeight
    }
  })
}
