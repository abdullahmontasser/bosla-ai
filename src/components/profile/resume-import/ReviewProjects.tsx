import { useState } from 'react'
import { Collection, Field, type EditorProps } from './ReviewCollection'

function Technologies({
  value,
  change,
  isAr,
}: {
  value: string[]
  change: (items: string[]) => void
  isAr: boolean
}) {
  const [draft, setDraft] = useState({ text: value.join(', '), items: value })
  return (
    <Field
      label={isAr ? 'التقنيات المستخدمة (مفصولة بفواصل)' : 'Technologies (comma separated)'}
      value={draft.items === value ? draft.text : value.join(', ')}
      onChange={(raw) => {
        const items = raw
          .split(/[,،]/)
          .map((s) => s.trim())
          .filter(Boolean)
        setDraft({ text: raw, items })
        change(items)
      }}
    />
  )
}

export function Projects({ data, update, isAr }: EditorProps) {
  return (
    <Collection
      items={data.projects}
      change={(projects) => update({ projects })}
      blank={{ name: '', role: '', technologies: [], description: '', url: '' }}
      labels={
        isAr
          ? {
              add: 'إضافة مشروع جديد',
              remove: 'حذف المشروع',
              empty: 'لم يتم استخراج مشاريع من هذا الملف.',
              title: 'مشروع',
            }
          : {
              add: 'Add project record',
              remove: 'Delete project',
              empty: 'No projects extracted from resume.',
              title: 'Project',
            }
      }
    >
      {(item, edit) => (
        <>
          <Field
            label={isAr ? 'اسم المشروع *' : 'Project Name *'}
            value={item.name}
            onChange={(name) => edit({ name })}
          />
          <Field
            label={isAr ? 'دورك في المشروع' : 'Role'}
            value={item.role}
            onChange={(role) => edit({ role })}
          />
          <Technologies
            isAr={isAr}
            value={item.technologies}
            change={(technologies) => edit({ technologies })}
          />
          <Field
            label={isAr ? 'رابط المشروع' : 'Project URL'}
            value={item.url}
            onChange={(url) => edit({ url })}
          />
          <Field
            multiline
            label={isAr ? 'وصف المشروع والإنجاز' : 'Description'}
            value={item.description}
            onChange={(description) => edit({ description })}
          />
        </>
      )}
    </Collection>
  )
}
