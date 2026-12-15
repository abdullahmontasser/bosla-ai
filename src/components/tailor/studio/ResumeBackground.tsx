import { GraduationCap, FolderGit2 } from 'lucide-react'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function ResumeBackground(model: Pick<StudioDraft, 'brief' | 'locale'>) {
  const { initialProfile } = model.brief
  const { isArabic } = model.locale
  return (
    <>
      {initialProfile?.projects && initialProfile.projects.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-border/50">
          <div className="flex items-center gap-2 border-b border-border/60 pb-2">
            <FolderGit2 className="h-4 w-4 text-primary" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {isArabic ? 'المشاريع الفنية البارزة' : 'Featured Technical Projects'}
            </h4>
          </div>
          <div className="space-y-3">
            {initialProfile.projects.map((proj, idx) => (
              <div
                key={idx}
                className="bg-muted/15 p-3 rounded-lg border border-border/50 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">{proj.title}</span>
                  {proj.role && (
                    <span className="text-[10px] text-muted-foreground">{proj.role}</span>
                  )}
                </div>
                {proj.description && (
                  <p className="text-xs text-muted-foreground">{proj.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {initialProfile?.educations && initialProfile.educations.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-border/50">
          <div className="flex items-center gap-2 border-b border-border/60 pb-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {isArabic ? 'التعليم والمؤهلات الأكاديمية' : 'Education & Credentials'}
            </h4>
          </div>
          <div className="space-y-2">
            {initialProfile.educations.map((edu, idx) => (
              <div
                key={idx}
                className="bg-muted/15 p-3 rounded-lg border border-border/50 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-foreground">
                    {edu.degree} in {edu.fieldOfStudy || 'General'}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{edu.schoolName}</p>
                </div>
                {edu.startDate && (
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {edu.startDate.slice(0, 4)} -{' '}
                    {edu.endDate ? edu.endDate.slice(0, 4) : 'Present'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
