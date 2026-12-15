'use client'

import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useResumeImport } from '@/hooks/profile/use-resume-import'
import { ImportHeader, ImportFooter } from './resume-import/ImportNavigation'
import { ResumeUpload } from './resume-import/ResumeUpload'
import { ResumeReview } from './resume-import/ResumeReview'

export interface ImportResumeModalProps {
  isOpen: boolean
  onClose: () => void
  profileId: string
  profileLanguage?: 'EN' | 'AR'
  lang: string
  dict?: Record<string, unknown>
  onImportSuccess: () => void
}

export function ImportResumeModal(props: ImportResumeModalProps) {
  if (!props.isOpen) return null
  return (
    <ImportSession
      key={JSON.stringify([props.profileId, props.profileLanguage, props.lang])}
      {...props}
    />
  )
}

function ImportSession(props: ImportResumeModalProps) {
  const flow = useResumeImport(props)
  const { isAr, draft, success, error, busy } = flow
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) flow.close()
      }}
    >
      <DialogContent
        data-testid="import-resume-modal-content"
        dir={isAr ? 'rtl' : 'ltr'}
        className="flex h-[85dvh] max-h-[760px] w-[95vw] max-w-3xl flex-col gap-0 overflow-hidden border-border-hairline bg-surface-panel p-0"
      >
        <ImportHeader flow={flow} />
        {error && (
          <p className="px-5 py-2 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <div key={flow.step} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {success ? (
            <p role="status" className="py-10 text-center text-lg font-semibold text-primary">
              {isAr ? 'تم تحديث الملف المهني بنجاح!' : 'Profile Successfully Synchronized!'}
            </p>
          ) : draft ? (
            <fieldset disabled={busy} className="min-w-0">
              <ResumeReview flow={flow} data={draft.data} />
            </fieldset>
          ) : (
            <ResumeUpload flow={flow} />
          )}
        </div>
        {draft && !success && <ImportFooter flow={flow} />}
      </DialogContent>
    </Dialog>
  )
}
