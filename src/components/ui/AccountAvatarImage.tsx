'use client'

import { useState } from 'react'

export function AccountAvatarImage({
  src,
  initials,
  alt = '',
}: {
  src?: string | null
  initials: string
  alt?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string>()
  if (!src || src === failedSrc) return <span aria-hidden>{initials}</span>
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="h-full w-full object-cover"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
    />
  )
}
