import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, PATCH } from './route'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { updateUserAvatar } from '@/lib/db/profiles'
import { NextRequest } from 'next/server'
import sharp from 'sharp'

vi.mock('@/auth', () => ({ auth: vi.fn() }))
vi.mock('@/lib/prisma', () => ({ prisma: { user: { findUnique: vi.fn() } } }))
vi.mock('@/lib/db/profiles', () => ({ updateUserAvatar: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const route = 'http://localhost:3000/api/profile/avatar'

async function pngData(width = 8) {
  const png = await sharp({ create: { width, height: 8, channels: 3, background: '#123456' } })
    .png()
    .toBuffer()
  return 'data:image/png;base64,' + png.toString('base64')
}

const patch = (body: string) => PATCH(new NextRequest(route, { method: 'PATCH', body }))

describe('avatar route', () => {
  beforeEach(() => vi.resetAllMocks())

  it('requires a session without a query id and for writes', async () => {
    expect((await GET(new NextRequest(route))).status).toBe(401)
    expect((await patch('{"image":null}')).status).toBe(401)
  })

  it('encodes supported legacy images and serves safe public headers', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ image: await pngData() } as never)
    const res = await GET(new NextRequest(route + '?u=fixture&v=1'))
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toBe('image/webp')
    expect(res.headers.get('Cache-Control')).toBe('no-store')
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(res.headers.get('Content-Security-Policy')).toContain('sandbox')
    const body = Buffer.from(await res.arrayBuffer())
    expect(Number(res.headers.get('Content-Length'))).toBe(body.length)
    expect((await sharp(body).metadata()).format).toBe('webp')
  })

  it.each(['data:image/svg+xml;base64,PHN2Zy8+', 'https://photos.example.test/avatar'])(
    'serves neither unsupported data nor redirects',
    async (image) => {
      vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ image } as never)
      const res = await GET(new NextRequest(route + '?u=fixture'))
      expect(res.status).toBe(404)
      expect(res.headers.has('Location')).toBe(false)
    },
  )

  it('saves and clears only the session avatar', async () => {
    vi.mocked(auth).mockResolvedValue({ user: { id: 'fixture' } } as never)
    vi.mocked(updateUserAvatar).mockImplementation(async (id, image) => ({ id, image }))
    const res = await patch(JSON.stringify({ image: await pngData(), userId: 'ignored' }))
    expect(res.status).toBe(200)
    expect((await res.json()).image).toMatch(/^\/api\/profile\/avatar\?u=fixture&v=2/)
    expect(updateUserAvatar).toHaveBeenLastCalledWith(
      'fixture',
      expect.stringMatching(/^data:image\/webp;/),
    )
    expect((await patch('{"image":""}')).status).toBe(200)
    expect(updateUserAvatar).toHaveBeenLastCalledWith('fixture', null)
  })

  it('rejects oversized streams and invalid raster inputs without writing', async () => {
    vi.mocked(auth).mockResolvedValue({ user: { id: 'fixture' } } as never)
    expect((await patch('x'.repeat(75_000))).status).toBe(413)
    expect((await patch(JSON.stringify({ image: await pngData(1025) }))).status).toBe(400)
    expect(
      (await patch(JSON.stringify({ image: (await pngData()).replace('image/png', 'image/webp') })))
        .status,
    ).toBe(400)
    expect((await patch('{')).status).toBe(400)
    expect(updateUserAvatar).not.toHaveBeenCalled()
  })
})
