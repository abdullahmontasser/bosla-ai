import { ArrowUp, ArrowDown, Edit2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  formatPeriod,
  hasQuantifiedMetric,
  type ExperienceCardProps,
  type WorkExperienceItem,
} from '@/hooks/profile/experience'
import type { ExperienceList } from '@/hooks/profile/use-experience-list'

interface RowProps {
  item: WorkExperienceItem
  list: ExperienceList
  index: number
  last: boolean
  edit: (item: WorkExperienceItem) => void
  fix: ExperienceCardProps['onFixBullet']
}

export function ExperienceRow({ item, list, index, last, edit, fix }: RowProps) {
  const { isAr, busy, move, confirm } = list
  return (
    <article className="space-y-3 py-5 first:pt-0">
      <header className="flex flex-wrap justify-between gap-2">
        <div className="min-w-0 wrap-anywhere">
          <h4 className="font-bold">
            <bdi>{item.jobTitle}</bdi>
          </h4>
          <p className="text-sm">
            <bdi>@ {item.companyName}</bdi>
            {item.location && (
              <>
                {' '}
                · <bdi>{item.location}</bdi>
              </>
            )}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {formatPeriod(item, isAr)}
          </p>
        </div>
        <div role="group" aria-label={item.jobTitle} className="flex">
          <Button
            size="icon"
            variant="ghost"
            aria-label={isAr ? 'تحريك لأعلى' : 'Move up'}
            disabled={busy || index === 0}
            onClick={() => move(index, -1)}
          >
            <ArrowUp className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={isAr ? 'تحريك لأسفل' : 'Move down'}
            disabled={busy || last}
            onClick={() => move(index, 1)}
          >
            <ArrowDown className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={isAr ? 'تعديل الخبرة' : 'Edit experience'}
            disabled={busy}
            onClick={() => edit(item)}
          >
            <Edit2 className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={isAr ? 'حذف الخبرة' : 'Delete experience'}
            disabled={busy}
            onClick={() => confirm(item.id)}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </header>
      <ul className="list-disc space-y-2 ps-4 text-sm marker:text-primary">
        {item.bullets.map((bullet, i) => (
          <li key={i} className="wrap-anywhere leading-relaxed">
            <bdi>{bullet}</bdi>{' '}
            {hasQuantifiedMetric(bullet) ? (
              <span
                className="font-mono text-xs text-primary"
                title={
                  isAr
                    ? 'إنجاز مقاس ومبني على الأرقام (Google XYZ)'
                    : 'Quantified Google XYZ metric'
                }
              >
                XYZ
              </span>
            ) : fix ? (
              <Button
                size="sm"
                variant="link"
                disabled={busy}
                onClick={() => fix(item.id, i, bullet)}
              >
                {isAr ? 'بدون أرقام · إصلاح بالذكاء الاصطناعي' : 'Needs metric · Fix with AI'}
              </Button>
            ) : (
              <span className="text-xs text-muted-foreground">
                {isAr ? 'بدون أرقام' : 'Needs metric'}
              </span>
            )}
          </li>
        ))}
      </ul>
    </article>
  )
}
