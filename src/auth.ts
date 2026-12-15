import NextAuth, { type NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import GitHub from 'next-auth/providers/github'
import Google from 'next-auth/providers/google'
import LinkedIn from 'next-auth/providers/linkedin'
import { authorizeCredentials } from '@/lib/auth/credentials'
import { versionedSessionConfig } from '@/lib/auth/session-version'
import { avatarSource } from '@/lib/profile/avatar-source'
import { prisma } from '@/lib/prisma'

export type OAuthProviderId = 'github' | 'google' | 'linkedin'

const OAUTH_ENV_KEYS: Record<OAuthProviderId, [string, string]> = {
  github: ['AUTH_GITHUB_ID', 'AUTH_GITHUB_SECRET'],
  google: ['AUTH_GOOGLE_ID', 'AUTH_GOOGLE_SECRET'],
  linkedin: ['AUTH_LINKEDIN_ID', 'AUTH_LINKEDIN_SECRET'],
}

/**
 * Only offer a provider when its credentials exist. A missing pair would
 * otherwise render a button that always fails with a configuration error.
 */
export function getEnabledOAuthProviders(
  env: Record<string, string | undefined> = process.env,
): OAuthProviderId[] {
  return (Object.keys(OAUTH_ENV_KEYS) as OAuthProviderId[]).filter((provider) => {
    const [idKey, secretKey] = OAUTH_ENV_KEYS[provider]
    return Boolean(env[idKey] && env[secretKey])
  })
}

function oauthProviders(env: Record<string, string | undefined>): NextAuthConfig['providers'] {
  const enabled = getEnabledOAuthProviders(env)
  const providers: NextAuthConfig['providers'] = []

  if (enabled.includes('github'))
    providers.push(GitHub({ allowDangerousEmailAccountLinking: true }))
  if (enabled.includes('google'))
    providers.push(Google({ allowDangerousEmailAccountLinking: true }))
  if (enabled.includes('linkedin'))
    providers.push(LinkedIn({ allowDangerousEmailAccountLinking: true }))

  return providers
}

export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  ...versionedSessionConfig(),
  logger: {
    error(error) {
      if (error.name !== 'CredentialsSignin') console.warn('[auth] request_failed')
    },
  },
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/en/login',
    error: '/en/login',
  },
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: authorizeCredentials,
    }),
    ...oauthProviders(process.env),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user?.id) {
        const snapshot = 'authVersion' in user ? user.authVersion : undefined
        const version =
          typeof snapshot === 'number'
            ? snapshot
            : account?.type === 'credentials'
              ? undefined
              : (
                  await prisma.user.findUnique({
                    where: { id: user.id },
                    select: { authVersion: true },
                  })
                )?.authVersion
        if (version === undefined) return null
        token.sub = user.id
        token.authVersion = version
      }
      if (token.sub) token.picture = avatarSource(token.sub, token.picture)
      return token
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub
      }
      return session
    },
    redirect({ url, baseUrl }) {
      // Relative destinations stay on this host. Absolute ones must match it.
      if (url.startsWith('/')) return `${baseUrl}${url}`
      try {
        if (new URL(url).origin === baseUrl) return url
      } catch {
        // Fall through to the safe destination.
      }
      return baseUrl
    },
  },
}))
