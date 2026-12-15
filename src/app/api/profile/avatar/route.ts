import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { updateUserAvatar } from '@/lib/db/profiles'
import {
  AVATAR_BODY_LIMIT,
  AVATAR_ERROR,
  avatarDataUri,
  encodeAvatar,
} from '@/lib/profile/avatar-raster'
import { avatarSource } from '@/lib/profile/avatar-source'

const publicHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; sandbox",
  'Cache-Control': 'no-store',
}
const tooLarge = Symbol('oversized avatar request')

async function readBody(request: Request): Promise<unknown> {
  if (Number(request.headers.get('content-length')) > AVATAR_BODY_LIMIT) {
    await request.body?.cancel()
    throw tooLarge
  }
  if (!request.body) throw new SyntaxError()
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > AVATAR_BODY_LIMIT) {
        await reader.cancel()
        throw tooLarge
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks, length)))
}

function avatarError(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: publicHeaders })
}

export async function GET(request: NextRequest) {
  try {
    const targetUserId = request.nextUrl.searchParams.get('u') || (await auth())?.user?.id
    if (!targetUserId) return avatarError('Unauthorized', 401)

    const user = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { image: true },
    })
    if (!user?.image) return avatarError('Avatar not found', 404)

    const result = await encodeAvatar(user.image)
    if (result.status === 'busy') return avatarError('Avatar service is busy', 503)
    if (result.status !== 'ok') return avatarError('Avatar not found', 404)
    return new NextResponse(new Uint8Array(result.bytes), {
      headers: {
        ...publicHeaders,
        'Content-Type': 'image/webp',
        'Content-Length': String(result.bytes.length),
      },
    })
  } catch {
    console.warn('[avatar] read_failed')
    return avatarError('Failed to fetch avatar', 500)
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const userId = (await auth())?.user?.id
    if (!userId) return avatarError('Unauthorized', 401)

    let input: unknown
    try {
      input = await readBody(request)
    } catch (error) {
      return error === tooLarge
        ? avatarError('Avatar request is too large', 413)
        : avatarError(AVATAR_ERROR, 400)
    }
    const image = input && typeof input === 'object' && 'image' in input ? input.image : undefined
    if (image !== null && typeof image !== 'string') return avatarError(AVATAR_ERROR, 400)

    let stored: string | null = null
    if (image) {
      const result = await encodeAvatar(image)
      if (result.status === 'busy') return avatarError('Avatar service is busy', 503)
      if (result.status !== 'ok') return avatarError(AVATAR_ERROR, 400)
      stored = avatarDataUri(result.bytes)
    }

    const updatedUser = await updateUserAvatar(userId, stored)
    for (const lang of ['en', 'ar']) {
      for (const page of ['profile', 'tailor', 'resume']) revalidatePath(`/${lang}/${page}`)
    }
    return NextResponse.json({ success: true, image: avatarSource(userId, updatedUser.image) })
  } catch {
    console.warn('[avatar] update_failed')
    return avatarError('Failed to update avatar', 500)
  }
}
