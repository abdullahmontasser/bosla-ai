import Link from 'next/link'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import type { getAuthCopy } from './copy'

export function PasswordResetAcknowledgement({
  copy,
  lang,
}: {
  copy: ReturnType<typeof getAuthCopy>
  lang: string
}) {
  return (
    <section className="space-y-5 rounded-lg border border-border/80 bg-card p-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-success">
        <CheckCircle2 className="h-6 w-6" aria-hidden />
      </div>
      <div role="status" className="space-y-1.5">
        <h2 className="text-lg font-bold text-foreground">{copy.forgotPasswordSentTitle}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {copy.forgotPasswordSentLead}
        </p>
      </div>
      <Link
        href={`/${lang}/login`}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
        <span>{copy.backToLogin}</span>
      </Link>
    </section>
  )
}
