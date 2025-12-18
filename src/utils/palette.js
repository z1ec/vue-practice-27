const PALETTE_SIZES = [3, 5, 7]
const FORMATS = ['hex', 'rgb']
const FALLBACK_COLORS = ['#667eea', '#64d8cb', '#ffb347']

const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

const hslToHex = (h, s, l) => {
  const sNorm = s / 100
  const lNorm = l / 100
  const k = (n) => (n + h / 30) % 12
  const a = sNorm * Math.min(lNorm, 1 - lNorm)
  const f = (n) => lNorm - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  const toHex = (x) => Math.round(255 * x)
    .toString(16)
    .padStart(2, '0')
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`.toUpperCase()
}

const generateColor = (baseHue, index) => {
  const hueRaw = baseHue + index * 24 + randomBetween(-8, 8)
  const hue = ((hueRaw % 360) + 360) % 360
  const saturation = randomBetween(60, 78)
  const lightness = randomBetween(40, 62)
  return hslToHex(hue, saturation, lightness)
}

const nextId = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `${Date.now()}-${Math.random()}`)

const buildColor = (hex, locked = false, id = nextId()) => ({ id, hex, locked })

const generatePalette = (size, existing = []) => {
  const baseHue = randomBetween(0, 359)
  return Array.from({ length: size }, (_, index) => {
    const current = existing[index]
    if (current?.locked) return current
    return buildColor(generateColor(baseHue, index))
  })
}

const hexToRgb = (hex) => {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `rgb(${r}, ${g}, ${b})`
}

const formatColor = (hex, mode) => (mode === 'hex' ? hex : hexToRgb(hex))

const chipText = (hex) => {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6 ? '#1a1a1a' : '#f8f8f8'
}

const colorAt = (palette, index) => palette[index]?.hex || FALLBACK_COLORS[index] || FALLBACK_COLORS[0]

export {
  PALETTE_SIZES,
  FORMATS,
  FALLBACK_COLORS,
  generatePalette,
  formatColor,
  chipText,
  colorAt,
  buildColor,
}
