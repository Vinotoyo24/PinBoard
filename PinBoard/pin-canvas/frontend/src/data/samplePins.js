// Sample/placeholder pin data shaped like what we'll eventually get from
// the Pinterest API (GET /v5/boards/{board_id}/pins). Swapping this out
// for real data later just means fetching from the backend instead of
// importing this file.
//
// Each pin: id, title, link (where clicking it would take you), image
// (url + natural width/height so we can lay things out without waiting
// on image load), board (which board it came from).

const seedTitles = [
  'Minimalist living room',
  'Terracotta pots DIY',
  'Weekend hiking outfit',
  'Sourdough starter guide',
  'Mid-century desk setup',
  'Watercolor sky study',
  'Tiny house floor plan',
  'Houseplant corner',
  'Hand-lettering practice',
  'Ceramic mug collection',
  'Urban sketching tips',
  'Garden path ideas',
  'Cozy reading nook',
  'Film photography roll',
  'Vintage typewriter',
  'Japanese stationery',
  'Backyard string lights',
  'Breakfast board spread',
  'Linen bedding styling',
  'Succulent arrangement',
  'Letterpress business cards',
  'Analog camera collection',
  'Kitchen herb garden',
  'Scandinavian interior'
]

function makePin(i) {
  const w = 300
  const h = 200 + ((i * 37) % 260) // varied aspect ratios like real pin grids
  return {
    id: `pin-${i}`,
    title: seedTitles[i % seedTitles.length],
    link: `https://pinterest.com/pin/${1000 + i}`,
    board: 'Sample Board',
    image: {
      url: `https://picsum.photos/seed/pincanvas${i}/${w}/${h}`,
      width: w,
      height: h
    }
  }
}

export const samplePins = Array.from({ length: 36 }, (_, i) => makePin(i))
