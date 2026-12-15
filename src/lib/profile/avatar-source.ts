import { createHash } from 'node:crypto'

export function avatarSource(userId: string, image: string | null | undefined): string | null {
  if (!image) return null
  const route = `/api/profile/avatar?u=${encodeURIComponent(userId)}&v=2`
  if (image.startsWith('data:')) {
    const revision = createHash('sha256').update(image).digest('hex').slice(0, 16)
    return route + '&r=' + revision
  }
  if (image.startsWith(route + '&r=') && /^[a-f0-9]{16}$/.test(image.slice(route.length + 3)))
    return image
  if (image.length > 2048 || !image.startsWith('https://')) return null

  try {
    const url = new URL(image)
    if (url.username || url.password) return null
    const appOrigins = [
      process.env.ACCOUNT_EMAIL_ORIGIN,
      process.env.AUTH_URL,
      process.env.NEXTAUTH_URL,
    ]
    for (const origin of appOrigins) {
      if (URL.canParse(origin ?? '') && new URL(origin!).origin === url.origin) return null
    }
    return url.href
  } catch {
    return null
  }
}
