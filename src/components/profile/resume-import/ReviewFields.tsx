import { Collection, Field, type EditorProps } from './ReviewCollection'

const fields = [
  ['fullName', 'الاسم الكامل *', 'Full Name *'],
  ['headline', 'المسمى المهني الرئيسي', 'Headline / Title'],
  ['email', 'البريد الإلكتروني', 'Email'],
  ['phone', 'رقم الهاتف', 'Phone'],
  ['location', 'الموقع الجغرافي', 'Location'],
  ['linkedinUrl', 'LinkedIn', 'LinkedIn'],
  ['githubUrl', 'GitHub', 'GitHub'],
  ['websiteUrl', 'الموقع الشخصي', 'Website'],
] as const
export function Identity({ data, update, isAr }: EditorProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(([key, ar, en]) => (
        <Field
          key={key}
          label={isAr ? ar : en}
          value={data[key]}
          onChange={(value) => update({ [key]: value })}
        />
      ))}
      <div className="sm:col-span-2">
        <Field
          multiline
          label={isAr ? 'الملخص المهني' : 'Professional Summary'}
          value={data.summary}
          onChange={(summary) => update({ summary })}
        />
      </div>
    </div>
  )
}

const educationFields = [
  ['degree', 'الدرجة العلمية *', 'Degree *'],
  ['institution', 'المؤسسة التعليمية / الجامعة *', 'Institution *'],
  ['fieldOfStudy', 'مجال الدراسة', 'Field of Study'],
  ['startDate', 'تاريخ البدء', 'Start Date'],
  ['endDate', 'تاريخ التخرج / الانتهاء', 'Graduation Date'],
  ['grade', 'التقدير / المعدل', 'Grade / GPA'],
] as const

export function Education({ data, update, isAr }: EditorProps) {
  return (
    <Collection
      items={data.educations}
      change={(educations) => update({ educations })}
      blank={{
        degree: '',
        institution: '',
        fieldOfStudy: '',
        startDate: '',
        endDate: '',
        grade: '',
      }}
      labels={
        isAr
          ? {
              add: 'إضافة مؤهل تعليمي جديد',
              remove: 'حذف المؤهل',
              empty: 'لم يتم استخراج مؤهلات تعليمية من هذا الملف.',
              title: 'المؤهل',
            }
          : {
              add: 'Add education record',
              remove: 'Delete education',
              empty: 'No education records extracted.',
              title: 'Degree',
            }
      }
    >
      {(item, edit) => (
        <div className="grid gap-4 sm:grid-cols-2">
          {educationFields.map(([key, ar, en]) => (
            <Field
              key={key}
              label={isAr ? ar : en}
              value={item[key]}
              onChange={(value) => edit({ [key]: value })}
            />
          ))}
        </div>
      )}
    </Collection>
  )
}
