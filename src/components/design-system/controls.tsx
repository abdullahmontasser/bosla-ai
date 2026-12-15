import { ArrowRight, CheckCircle2, ChevronRight, Droplets, Search, Send } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  RtlIcon,
  Textarea,
} from '@/components/ui'
import type { Dictionary } from '@/lib/i18n/types'
import type { Locale } from '@/lib/i18n/config'
import { OverlayExamples } from './overlay-examples'

export function Controls({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const ar = locale === 'ar'
  const t = dict.designSystem
  return (
    <section id="controls" className="scroll-mt-20 space-y-6 border-t border-border-hairline pt-8">
      <h2 className="text-2xl font-semibold">{t.buttons}</h2>
      <div className="flex flex-wrap items-center gap-3">
        <Button>{ar ? 'أساسي' : 'Primary'}</Button>
        <Button variant="black">{ar ? 'عالي التباين' : 'High contrast'}</Button>
        <Button variant="secondary">{ar ? 'ثانوي' : 'Secondary'}</Button>
        <Button variant="outline">{ar ? 'بإطار' : 'Outline'}</Button>
        <Button variant="ghost">{ar ? 'شفاف' : 'Ghost'}</Button>
        <Button variant="destructive">{dict.common.delete}</Button>
        <Button variant="link" asChild>
          <a href="#agent">{ar ? 'تجربة المساعد' : 'Try Copilot'}</a>
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm">{ar ? 'صغير' : 'Small'}</Button>
        <Button>{ar ? 'عادي' : 'Default'}</Button>
        <Button size="lg">{ar ? 'كبير' : 'Large'}</Button>
        <Button size="icon" aria-label={ar ? 'إرسال' : 'Send'}>
          <RtlIcon icon={Send} size={16} />
        </Button>
        <Button disabled>{ar ? 'معطّل' : 'Disabled'}</Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h3 className="font-semibold">{t.inputs}</h3>
          <label className="grid gap-2 text-sm">
            {dict.tailor?.jobTitleLabel ?? (ar ? 'المسمى الوظيفي' : 'Job title')}
            <Input placeholder={t.inputPlaceholder} />
          </label>
          <label className="grid gap-2 text-sm">
            {dict.tailor?.jobDescriptionLabel ?? (ar ? 'وصف الوظيفة' : 'Job description')}
            <Textarea rows={3} placeholder={t.textareaPlaceholder} />
          </label>
        </div>
        <div className="space-y-4">
          <h3 className="font-semibold">{t.cards}</h3>
          <Card>
            <CardHeader>
              <CardTitle className="rtl:leading-relaxed">{t.cardTitle}</CardTitle>
              <CardDescription>{t.cardDescription}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2" aria-label={t.badges}>
              <Badge>{ar ? 'جديد' : 'New'}</Badge>
              <Badge variant="secondary">{ar ? 'مسودة' : 'Draft'}</Badge>
              <Badge variant="outline">{ar ? 'قيد المراجعة' : 'In review'}</Badge>
              <Badge variant="success">{ar ? 'مكتمل' : 'Complete'}</Badge>
              <Badge variant="destructive">{ar ? 'خطأ' : 'Error'}</Badge>
            </CardContent>
            <CardFooter>
              <OverlayExamples dict={dict} />
            </CardFooter>
          </Card>
        </div>
        <div className="space-y-3">
          <h3 className="font-semibold">{t.typography}</h3>
          <p className="font-serif text-3xl ltr:italic rtl:font-arabic-serif rtl:leading-loose">
            {t.cardTitle}
          </p>
          <p>{t.cardDescription}</p>
          <code className="text-sm">TypeScript · 0123456789</code>
        </div>
        <div className="space-y-3">
          <h3 className="font-semibold">{t.icons}</h3>
          <div className="flex items-center gap-3 text-sm">
            <RtlIcon icon={ChevronRight} />
            <RtlIcon icon={ArrowRight} />
            <RtlIcon icon={Send} />
            {ar ? 'تنعكس مع الاتجاه' : 'Mirrored in Arabic'}
          </div>
          <div className="flex items-center gap-3 text-sm">
            <CheckCircle2 />
            <Search />
            <Droplets />
            {ar ? 'ثابتة الاتجاه' : 'Fixed direction'}
          </div>
        </div>
      </div>
    </section>
  )
}
