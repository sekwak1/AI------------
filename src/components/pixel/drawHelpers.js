export const WIDTH = 192
export const HEIGHT = 128

export function plot(ctx, x, y, color) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, 1, 1)
}

export function fillRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

export function blit(ctx, ox, oy, rows, palette) {
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y]
    for (let x = 0; x < row.length; x += 1) {
      const key = row[x]
      if (key !== '.' && palette[key]) {
        plot(ctx, ox + x, oy + y, palette[key])
      }
    }
  }
}
