import { useState } from 'react'
import Input from '../../components/Input'
import { useI18n } from '../../lib/i18n'
import { isDate } from './usePaymentFilters'

// The box keeps its own value while it is typed. Only a real date, or empty, is given to the page.
function DateField({ label, value, min, max, onChange }) {
  const [draft, setDraft] = useState(value)
  const [shown, setShown] = useState(value)

  // The URL changed (Back button, reset): show it in the box
  if (value !== shown) {
    setShown(value)
    setDraft(value)
  }

  function handleChange(event) {
    const next = event.target.value
    setDraft(next)
    if (next === '' || isDate(next)) onChange(next)
  }

  return (
    <label className="flex items-center gap-2 text-sm text-ink-soft">
      {label}
      <Input type="date" value={draft} min={min} max={max} onChange={handleChange} onBlur={() => setDraft(value)} />
    </label>
  )
}

// Both days are inside the range. Empty means no limit.
export default function DateRange({ from, to, onChange }) {
  const { t } = useI18n()

  return (
    <div className="flex flex-wrap items-center gap-3">
      <DateField label={t('payments.from')} value={from} max={to} onChange={(value) => onChange('from', value)} />
      <DateField label={t('payments.to')} value={to} min={from} onChange={(value) => onChange('to', value)} />
    </div>
  )
}
