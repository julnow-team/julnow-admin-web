import { Link } from 'react-router-dom'

// Above the title of a sub page. items: [{ label, to }], the last one is the current page and has no `to`.
export default function Breadcrumb({ items }) {
  return (
    <nav className="mb-2 flex items-center gap-2 text-xs tracking-[0.01em] text-muted">
      {items.map((item, index) => (
        <span key={item.label} className="flex items-center gap-2">
          {index > 0 && <span aria-hidden="true">/</span>}
          {item.to ? (
            <Link to={item.to} className="hover:text-ink">
              {item.label}
            </Link>
          ) : (
            <span className="text-ink-soft">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
