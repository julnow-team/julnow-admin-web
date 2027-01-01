import { Clock } from 'lucide-react'
import Breadcrumb from '../components/Breadcrumb'
import Card from '../components/Card'
import PageHeader from '../components/PageHeader'
import { useI18n } from '../lib/i18n'

// For pages with no API yet. When the real page is ready, change only its route in App.jsx.
export default function ComingSoonPage({ titleKey, breadcrumb }) {
  const { t } = useI18n()

  return (
    <>
      {breadcrumb && <Breadcrumb items={breadcrumb.map((item) => ({ label: t(item.labelKey), to: item.to }))} />}
      <PageHeader title={t(titleKey)} />
      <Card className="flex items-center gap-4 p-5">
        <Clock size={24} className="shrink-0 text-primary" aria-hidden="true" />
        <div>
          <h2 className="text-base text-ink">{t('comingSoon.title')}</h2>
          <p className="text-sm text-ink-soft">{t('comingSoon.body')}</p>
        </div>
      </Card>
    </>
  )
}
