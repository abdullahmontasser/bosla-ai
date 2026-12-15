import { Input } from '@/components/ui/input'
import type { ExperienceForm } from '@/hooks/profile/use-experience-form'

export function ExperienceFields({ form }: { form: ExperienceForm }) {
  const { draft, isAr, update } = form
  return (
    <div className="grid gap-4 pb-5 text-sm sm:grid-cols-2">
      <label className="grid gap-1">
        {isAr ? 'المسمى الوظيفي *' : 'Job Title *'}
        <Input
          dir="auto"
          required
          placeholder={isAr ? 'مهندس برمجيات' : 'Software Engineer'}
          value={draft.jobTitle}
          onChange={(e) => update({ jobTitle: e.target.value })}
        />
      </label>
      <label className="grid gap-1">
        {isAr ? 'اسم الشركة أو المؤسسة *' : 'Company Name *'}
        <Input
          dir="auto"
          required
          placeholder={isAr ? 'شركة التقنية المتقدمة' : 'Acme Corp'}
          value={draft.companyName}
          onChange={(e) => update({ companyName: e.target.value })}
        />
      </label>
      <label className="grid gap-1 sm:col-span-2">
        {isAr ? 'الموقع الجغرافي' : 'Location'}
        <Input
          dir="auto"
          value={draft.location}
          onChange={(e) => update({ location: e.target.value })}
        />
      </label>
      <label className="grid gap-1">
        {isAr ? 'تاريخ البدء *' : 'Start Date *'}
        <Input
          required
          type="date"
          value={draft.startDate}
          onChange={(e) => update({ startDate: e.target.value })}
        />
      </label>
      <label className="grid gap-1">
        {isAr ? 'تاريخ الانتهاء' : 'End Date'}
        <Input
          type="date"
          disabled={draft.isCurrent}
          value={draft.endDate}
          onChange={(e) => update({ endDate: e.target.value })}
        />
      </label>
      <label className="flex items-center gap-2 sm:col-span-2">
        <input
          type="checkbox"
          checked={draft.isCurrent}
          onChange={(e) => update({ isCurrent: e.target.checked })}
        />
        {isAr ? 'أعمل حالياً في هذه الوظيفة' : 'I currently work here'}
      </label>
    </div>
  )
}
