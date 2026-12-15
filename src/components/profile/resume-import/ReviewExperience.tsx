import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { Collection, Field, type EditorProps } from './ReviewCollection'

export function Experience({ data, update, isAr }: EditorProps) {
  return (
    <Collection
      items={data.experiences}
      change={(experiences) => update({ experiences })}
      blank={{
        companyName: '',
        jobTitle: '',
        location: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
        bullets: [''],
      }}
      labels={
        isAr
          ? {
              add: 'إضافة خبرة عمل جديدة',
              remove: 'حذف هذه الخبرة',
              empty: 'لم يتم استخراج خبرات وظيفية من هذا الملف.',
              title: 'خبرة',
            }
          : {
              add: 'Add work experience',
              remove: 'Delete role',
              empty: 'No work experience records extracted.',
              title: 'Role',
            }
      }
    >
      {(item, edit) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={isAr ? 'المسمى الوظيفي *' : 'Job Title *'}
              value={item.jobTitle || item.title || ''}
              onChange={(jobTitle) => edit({ jobTitle, title: undefined })}
            />
            <Field
              label={isAr ? 'الشركة / جهة العمل *' : 'Company *'}
              value={item.companyName || item.company || ''}
              onChange={(companyName) => edit({ companyName, company: undefined })}
            />
            <Field
              label={isAr ? 'تاريخ البدء' : 'Start Date'}
              placeholder="YYYY-MM"
              value={item.startDate}
              onChange={(startDate) => edit({ startDate })}
            />
            <Field
              label={isAr ? 'تاريخ الانتهاء' : 'End Date'}
              placeholder="YYYY-MM"
              disabled={item.isCurrent}
              value={item.endDate}
              onChange={(endDate) => edit({ endDate })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={item.isCurrent}
              onChange={(e) => edit({ isCurrent: e.target.checked })}
            />
            {isAr ? 'أعمل هنا حالياً' : 'Current role'}
          </label>
          {item.bullets.map((bullet, i) => (
            <div key={i} className="grid grid-cols-[1fr_auto] items-end gap-2">
              <Field
                label={(isAr ? 'نقطة إنجاز ' : 'Accomplishment Bullet ') + (i + 1)}
                value={bullet}
                onChange={(text) =>
                  edit({ bullets: item.bullets.map((v, j) => (j === i ? text : v)) })
                }
              />
              <Button
                size="icon"
                variant="ghost"
                aria-label={isAr ? 'حذف هذه النقطة' : 'Delete bullet'}
                onClick={() => edit({ bullets: item.bullets.filter((_, j) => j !== i) })}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() => edit({ bullets: [...item.bullets, ''] })}
          >
            {isAr ? 'إضافة نقطة إنجاز' : 'Add bullet'}
          </Button>
        </>
      )}
    </Collection>
  )
}
