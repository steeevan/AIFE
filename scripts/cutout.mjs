// One-off: remove the white background from retro1.webp.
// The shoe's white panels touch the white floor, so a plain border
// flood-fill leaks into them. Fix: dilate the "shoe" (non-background)
// mask first to seal the thin white necks, THEN flood only the
// background that is still reachable. Outputs a transparent PNG.
import sharp from 'sharp'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const input = path.join(dir, '../src/assets/retro1.webp')
const output = path.join(dir, '../src/assets/shoe-cutout.png')

const { data, info } = await sharp(input)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })

const { width, height, channels } = info
const N = width * height
const at = (x, y) => (y * width + x) * channels

// Background = light & near-gray (low saturation).
const bg = new Uint8Array(N)
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = at(x, y)
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2]
    const mx = Math.max(r, g, b)
    const mn = Math.min(r, g, b)
    bg[y * width + x] = mn >= 200 && mx - mn <= 30 ? 1 : 0
  }
}

// Foreground = !bg. Dilate it by R to seal thin white channels that
// connect interior panels to the outside floor.
const R = 4
const fg = new Uint8Array(N)
for (let p = 0; p < N; p++) fg[p] = bg[p] ? 0 : 1

function dilate(src) {
  const dst = new Uint8Array(N)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let on = 0
      for (let dy = -R; dy <= R && !on; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const nx = x + dx,
            ny = y + dy
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue
          if (src[ny * width + nx]) {
            on = 1
            break
          }
        }
      }
      dst[y * width + x] = on
    }
  }
  return dst
}

const fgD = dilate(fg) // sealed shoe
// Floodable background = NOT in the dilated shoe.
const open = new Uint8Array(N)
for (let p = 0; p < N; p++) open[p] = fgD[p] ? 0 : 1

// Flood the open background from the borders.
const reached = new Uint8Array(N)
const stack = []
for (let x = 0; x < width; x++) {
  stack.push(x, 0, x, height - 1)
}
for (let y = 0; y < height; y++) {
  stack.push(0, y, width - 1, y)
}
while (stack.length) {
  const y = stack.pop()
  const x = stack.pop()
  if (x < 0 || y < 0 || x >= width || y >= height) continue
  const p = y * width + x
  if (reached[p] || !open[p]) continue
  reached[p] = 1
  stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1)
}

// A pixel is removed if it is background AND lies in the reachable
// outer region (this trims the dilation halo back to true shoe edges).
// We grow "reached" back by R over background pixels so the halo ring
// around the shoe is also cleared.
let removeMask = reached
for (let r = 0; r < R; r++) {
  const grown = removeMask.slice()
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x
      if (removeMask[p] || !bg[p]) continue
      if (
        (x > 0 && removeMask[p - 1]) ||
        (x < width - 1 && removeMask[p + 1]) ||
        (y > 0 && removeMask[p - width]) ||
        (y < height - 1 && removeMask[p + width])
      ) {
        grown[p] = 1
      }
    }
  }
  removeMask = grown
}

let removed = 0
for (let p = 0; p < N; p++) {
  if (removeMask[p]) {
    data[p * channels + 3] = 0
    removed++
  }
}

await sharp(data, { raw: { width, height, channels } })
  .png()
  .toFile(output)

console.log(
  `Cutout written (${width}x${height}); removed ${(
    (100 * removed) /
    N
  ).toFixed(1)}% as background`,
)
