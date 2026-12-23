// Numbers always use Latin digits (0-9), in English and in Khmer

export function formatNumber(value) {
  return value.toLocaleString('en-US')
}

export function formatMoney(value) {
  return `$${formatNumber(value)}`
}

// 11.4 -> "+11.4%", -3 -> "-3%", 0 -> "0%"
export function formatChange(value) {
  const text = value.toLocaleString('en-US', { maximumFractionDigits: 1 })
  return `${value > 0 ? '+' : ''}${text}%`
}

// Month names come from the locale files, because some browsers have no Khmer data for Intl.
// Pass the t function from useI18n.

// "2026-09-30T09:00:00Z" -> "September 2026" (or "កញ្ញា 2026")
export function formatMonth(iso, t) {
  const date = new Date(iso)
  return `${t(`month.${date.getUTCMonth() + 1}`)} ${date.getUTCFullYear()}`
}

// "2025-03-12T10:00:00Z" -> "12-03-2025" (the same in English and Khmer)
export function formatDate(iso) {
  const date = new Date(iso)
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}-${month}-${date.getUTCFullYear()}`
}

// Whole days from now until iso, never below 0
export function daysLeft(iso) {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000))
}
