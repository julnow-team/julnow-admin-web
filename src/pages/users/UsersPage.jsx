import { useEffect, useState } from 'react'
import { getUsers, getUserStats, HAS_USER_STATS } from '../../api/users'
import PageHeader from '../../components/PageHeader'
import { useI18n } from '../../lib/i18n'
import { useToast } from '../../lib/toast'
import { useApi } from '../../lib/useApi'
import AlertRow from './AlertRow'
import KpiRow from './KpiRow'
import StatusDialog from './StatusDialog'
import UserDrawer from './UserDrawer'
import UsersTable, { PAGE_SIZE } from './UsersTable'
import { useUserFilters } from './useUserFilters'

export default function UsersPage() {
  const { t } = useI18n()
  const showToast = useToast()
  const { filters, search, setSearch, setFilter, setPage, reset } = useUserFilters()

  const stats = useApi(getUserStats)
  const users = useApi(getUsers, { ...filters, size: PAGE_SIZE })

  // The user in the details drawer, and the status change waiting for a yes: { user, status }
  const [viewing, setViewing] = useState(null)
  const [change, setChange] = useState(null)

  function askStatus(user, status) {
    setChange({ user, status })
  }

  // After a suspend or reactivate: say it worked, show the new status in the drawer, and load the list and the numbers again
  function handleDone(updated) {
    setChange(null)
    showToast(t(updated.status === 'SUSPENDED' ? 'users.toast.suspended' : 'users.toast.reactivated', { name: updated.fullName }))
    if (viewing?.id === updated.id) setViewing(updated)
    users.reload()
    stats.reload()
  }

  // A page number in the URL that is too big (an old link): go to the last page
  const totalPages = users.data?.totalPages ?? 0
  useEffect(() => {
    if (totalPages > 0 && filters.page >= totalPages) setPage(totalPages - 1)
  }, [totalPages, filters.page, setPage])

  return (
    <>
      <PageHeader title={t('users.title')} subtitle={t('users.subtitle')} />

      <div className="flex flex-col gap-6">
        {HAS_USER_STATS && (
          <>
            <KpiRow stats={stats} />
            <AlertRow stats={stats} />
          </>
        )}
        <UsersTable
          users={users}
          stats={stats}
          filters={filters}
          search={search}
          onSearch={setSearch}
          onFilter={setFilter}
          onPage={setPage}
          onReset={reset}
          onView={setViewing}
          onStatus={askStatus}
        />
      </div>

      <UserDrawer user={viewing} onClose={() => setViewing(null)} onStatus={askStatus} />
      <StatusDialog change={change} onClose={() => setChange(null)} onDone={handleDone} onStale={users.reload} />
    </>
  )
}
