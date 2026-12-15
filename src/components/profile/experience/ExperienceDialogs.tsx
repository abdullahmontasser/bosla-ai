import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { ExperienceForm } from '@/hooks/profile/use-experience-form'
import type { ExperienceList } from '@/hooks/profile/use-experience-list'
import { ExperienceFields } from './ExperienceFields'
import { BulletFields } from './BulletFields'

export function EditDialog({ form }: { form: ExperienceForm }) {
  const { isAr, editing, open, saving, close, error } = form
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) close()
      }}
    >
      <DialogContent
        dir={isAr ? 'rtl' : 'ltr'}
        className="max-h-[90dvh] w-[95vw] max-w-2xl overflow-y-auto bg-surface-panel"
      >
        <DialogHeader className="pe-6">
          <DialogTitle className="leading-relaxed rtl:tracking-normal">
            {editing
              ? isAr
                ? 'تعديل الخبرة المهنية'
                : 'Edit Work Experience'
              : isAr
                ? 'إضافة خبرة مهنية جديدة'
                : 'Add Work Experience'}
          </DialogTitle>
          <DialogDescription>
            {isAr
              ? 'أدخل تفاصيل الوظيفة وصغ إنجازاتك بمعيار Google XYZ لإبراز النتائج.'
              : 'Enter your role details and craft measurable achievements with Google XYZ formula.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.save} className="min-w-0 space-y-4">
          <fieldset disabled={saving} className="min-w-0 divide-y divide-border-hairline">
            <ExperienceFields form={form} />
            <BulletFields form={form} />
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter className="gap-2 border-t border-border-hairline pt-4">
            <Button type="button" variant="outline" disabled={saving} onClick={close}>
              {isAr ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? isAr
                  ? 'جارٍ الحفظ...'
                  : 'Saving...'
                : isAr
                  ? 'حفظ الخبرة'
                  : 'Save Experience'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function DeleteDialog({ list }: { list: ExperienceList }) {
  const { isAr, deleting, confirm, remove, busy, error } = list
  return (
    <Dialog
      open={!!deleting}
      onOpenChange={(value) => {
        if (!value) confirm()
      }}
    >
      <DialogContent dir={isAr ? 'rtl' : 'ltr'}>
        <DialogHeader className="pe-6">
          <DialogTitle className="leading-relaxed rtl:tracking-normal">
            {isAr ? 'تأكيد حذف الخبرة المهنية' : 'Delete Work Experience'}
          </DialogTitle>
          <DialogDescription>
            {isAr
              ? 'هل أنت متأكد من رغبتك في حذف هذه الخبرة المهنية؟ لا يمكن التراجع عن هذا الإجراء.'
              : 'Are you sure you want to delete this work experience? This action cannot be undone.'}
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter className="gap-2">
          <Button variant="outline" disabled={busy} onClick={() => confirm()}>
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button variant="destructive" disabled={busy} onClick={remove}>
            {busy ? (isAr ? 'جارٍ الحذف...' : 'Deleting...') : isAr ? 'حذف' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
