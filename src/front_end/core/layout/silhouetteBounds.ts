import Phaser from 'phaser'

export interface SilhouetteBounds {
  x: number
  y: number
  width: number
  height: number
  centerX: number
  centerY: number
}

// Memory cache to ensure zero redundant pixel calculations
const boundsCache = new Map<string, SilhouetteBounds>()

/**
 * Calculates the exact non-transparent bounding box (silhouette) of a texture frame in Phaser.
 * 
 * @param textureManager Phaser.Textures.TextureManager
 * @param textureKey The key of the texture (e.g. 'char_klahan')
 * @param frameNameOrIndex The frame index (number) or frame key (string), defaults to 0
 * @param alphaThreshold Minimum alpha value (0-255) to consider as opaque (default: 16)
 */
export function getTextureSilhouetteBounds(
  textureManager: Phaser.Textures.TextureManager,
  textureKey: string,
  frameNameOrIndex: string | number = 0,
  alphaThreshold: number = 16
): SilhouetteBounds {
  const cacheKey = `${textureKey}_${frameNameOrIndex}_${alphaThreshold}`
  if (boundsCache.has(cacheKey)) {
    return boundsCache.get(cacheKey)!
  }

  const texture = textureManager.get(textureKey)
  if (!texture) {
    console.warn(`[getTextureSilhouetteBounds] Texture not found: ${textureKey}`)
    return createFallbackBounds(1080, 1080)
  }

  const frame = texture.get(frameNameOrIndex)
  if (!frame) {
    console.warn(`[getTextureSilhouetteBounds] Frame not found: ${frameNameOrIndex} in ${textureKey}`)
    return createFallbackBounds(texture.getSourceImage().width || 1080, texture.getSourceImage().height || 1080)
  }

  const sourceImage = frame.source.image as HTMLImageElement | HTMLCanvasElement
  if (!sourceImage) {
    return createFallbackBounds(frame.width, frame.height)
  }

  // Create an offscreen canvas to inspect pixel data for the specific frame
  const canvas = document.createElement('canvas')
  canvas.width = frame.cutWidth || frame.width
  canvas.height = frame.cutHeight || frame.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })

  if (!ctx) {
    return createFallbackBounds(canvas.width, canvas.height)
  }

  // Draw the exact frame slice to offscreen canvas
  ctx.drawImage(
    sourceImage,
    frame.cutX,
    frame.cutY,
    canvas.width,
    canvas.height,
    0,
    0,
    canvas.width,
    canvas.height
  )

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  let minX = canvas.width
  let maxX = -1
  let minY = canvas.height
  let maxY = -1

  // Scan alpha channel (every 4th byte: idx + 3)
  for (let y = 0; y < canvas.height; y++) {
    const rowOffset = y * canvas.width * 4
    for (let x = 0; x < canvas.width; x++) {
      const alpha = imgData[rowOffset + x * 4 + 3]
      if (alpha >= alphaThreshold) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  // If frame is completely empty/transparent, fallback to full frame
  if (maxX < minX || maxY < minY) {
    const fallback = createFallbackBounds(canvas.width, canvas.height)
    boundsCache.set(cacheKey, fallback)
    return fallback
  }

  const width = maxX - minX + 1
  const height = maxY - minY + 1
  const result: SilhouetteBounds = {
    x: minX,
    y: minY,
    width,
    height,
    centerX: minX + width / 2,
    centerY: minY + height / 2,
  }

  boundsCache.set(cacheKey, result)
  return result
}

function createFallbackBounds(width: number, height: number): SilhouetteBounds {
  return {
    x: 0,
    y: 0,
    width,
    height,
    centerX: width / 2,
    centerY: height / 2,
  }
}
