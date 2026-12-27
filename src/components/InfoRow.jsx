// One "label ... value" line. Put the rows inside a <dl>.
export default function InfoRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 text-sm">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="flex min-w-0 flex-col items-end text-right break-words text-ink">{children}</dd>
    </div>
  )
}
