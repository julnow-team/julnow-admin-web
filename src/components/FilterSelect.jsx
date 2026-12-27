import { useI18n } from '../lib/i18n'
import Select from './Select'

// A filter of a table, like "Plan: All". The first option is "All", the others are the values with the text of `textKey`.
export default function FilterSelect({ name, value, values, textKey, onChange }) {
  const { t } = useI18n()
  const label = t(`users.filter.${name}`)

  return (
    <Select
      value={value}
      onChange={onChange}
      label={label}
      prefix={label}
      options={[
        { value: '', label: t('users.filter.all') },
        ...values.map((item) => ({ value: item, label: t(`${textKey}.${item}`) })),
      ]}
    />
  )
}
