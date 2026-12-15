import { useEffect, useState, useRef } from 'react'
import { UploadCloud } from 'lucide-react'
import type { ResumeImport } from '@/hooks/profile/use-resume-import'

function Progress({ flow }: { flow: ResumeImport }) {
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    const extract = setTimeout(() => setPhase(1), 500)
    const structure = setTimeout(() => setPhase(2), 1400)
    return () => {
      clearTimeout(extract)
      clearTimeout(structure)
    }
  }, [])
  const phases = flow.isAr
    ? ['فحص بنية وتنسيق الملف', 'استخراج النصوص والفقرات الرقمية', 'تنظيم بيانات السيرة الذاتية']
    : ['Validating format & magic bytes', 'Extracting raw document text', 'Structuring resume data']
  return (
    <div role="status" className="space-y-4 py-10 text-center">
      <strong>
        {flow.isAr ? 'جارٍ تحليل واستخراج السيرة الذاتية' : 'Analyzing & Structuring Resume'}
      </strong>
      <p className="truncate">
        <bdi>{flow.filename}</bdi>
      </p>
      <p className="text-primary">{phases[phase]}</p>
    </div>
  )
}

export function ResumeUpload({ flow }: { flow: ResumeImport }) {
  const { isAr, upload } = flow
  const input = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)
  if (flow.busy) return <Progress flow={flow} />
  return (
    <div className="space-y-4">
      {flow.isTargetAr && (
        <div className="flex flex-wrap gap-2 text-sm">
          <strong>
            {isAr ? 'الاستيراد مخصص للسيرة الذاتية العربية' : 'Target: Arabic Master Resume'}
          </strong>
          <span className="text-primary">
            {isAr ? 'النسخة العربية (AR)' : 'Arabic Version (AR)'}
          </span>
        </div>
      )}
      <input
        hidden
        ref={input}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={(e) => {
          upload(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <button
        className="flex w-full flex-col items-center gap-4 rounded-lg border border-dashed border-border-hairline p-10 hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[drag=true]:bg-accent"
        data-drag={drag}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          upload(e.dataTransfer.files[0])
        }}
      >
        <UploadCloud className="size-8 text-primary" />
        <strong>
          {isAr
            ? 'اسحب وأفلت سيرتك الذاتية هنا، أو تصفح الملفات'
            : 'Drop your resume here, or browse files'}
        </strong>
        <span className="text-sm text-muted-foreground">
          {isAr
            ? 'ملفات PDF و Word (DOCX) بحجم يصل إلى 10 ميجابايت'
            : 'PDF & Word (DOCX) up to 10MB'}
        </span>
      </button>
    </div>
  )
}
