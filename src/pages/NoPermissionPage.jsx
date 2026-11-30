import PageHeader from '../components/PageHeader'
import { useI18n } from '../lib/i18n'

export default function NoPermissionPage() {
  const { t } = useI18n()

  return (
    <>
      <PageHeader title={t('noPermission.title')} />
      <div className="rounded-xl border border-line bg-surface p-8 text-sm text-muted">{t('noPermission.body')}</div>
    </>
  )
}
