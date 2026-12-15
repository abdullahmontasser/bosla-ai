import sharp from 'sharp'

export const AVATAR_BODY_LIMIT = 72 * 1024
export const AVATAR_ERROR = 'Avatar must be a valid image under 50 KB'
const IMAGE_LIMIT = 51_200
const INPUT_DIMENSION = 1024
const OUTPUT_DIMENSION = 256
const MIME_PREFIX = 'data:image/webp;base64,'
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

type RasterResult = { status: 'ok'; bytes: Buffer } | { status: 'invalid' | 'busy' }
let active = 0

function isStaticPng(bytes: Buffer) {
  if (!bytes.subarray(0, 8).equals(PNG_SIGNATURE)) return false
  for (let index = 8; index + 12 <= bytes.length;) {
    const length = bytes.readUInt32BE(index)
    const type = bytes.toString('ascii', index + 4, index + 8)
    index += 12 + length
    if (type === 'acTL' || type === 'fcTL' || type === 'fdAT') return false
    if (type === 'IEND') return length === 0 && index === bytes.length
  }
  return false
}

function hasSignature(format: string, bytes: Buffer) {
  if (format === 'png') return isStaticPng(bytes)
  if (format === 'jpeg') {
    return (
      bytes.length >= 4 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff &&
      bytes[bytes.length - 2] === 0xff &&
      bytes[bytes.length - 1] === 0xd9
    )
  }
  return (
    bytes.length >= 12 &&
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.readUInt32LE(4) + 8 === bytes.length &&
    bytes.toString('ascii', 8, 12) === 'WEBP'
  )
}

export async function encodeAvatar(image: string): Promise<RasterResult> {
  if (image.length > MIME_PREFIX.length + 4 * Math.ceil(IMAGE_LIMIT / 3))
    return { status: 'invalid' }
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image)
  if (!match || match[0] !== image) return { status: 'invalid' }
  const [, format, base64] = match
  const bytes = Buffer.from(base64, 'base64')
  if (
    bytes.length > IMAGE_LIMIT ||
    bytes.toString('base64') !== base64 ||
    !hasSignature(format, bytes)
  ) {
    return { status: 'invalid' }
  }

  if (active >= 2) return { status: 'busy' }
  active += 1
  try {
    const decoder = sharp(bytes, {
      failOn: 'warning',
      limitInputPixels: INPUT_DIMENSION ** 2,
      sequentialRead: true,
    }).timeout({ seconds: 2 })
    const { width, height, pages, format: decodedFormat } = await decoder.metadata()
    if (
      !width ||
      !height ||
      width > INPUT_DIMENSION ||
      height > INPUT_DIMENSION ||
      (pages !== undefined && pages !== 1) ||
      decodedFormat !== format
    )
      return { status: 'invalid' }

    const output = await decoder
      .autoOrient()
      .resize(OUTPUT_DIMENSION, OUTPUT_DIMENSION, { fit: 'inside', withoutEnlargement: true })
      .webp()
      .toBuffer()
    return output.length <= IMAGE_LIMIT ? { status: 'ok', bytes: output } : { status: 'invalid' }
  } catch {
    return { status: 'invalid' }
  } finally {
    active -= 1
  }
}

export function avatarDataUri(bytes: Buffer) {
  return MIME_PREFIX + bytes.toString('base64')
}
