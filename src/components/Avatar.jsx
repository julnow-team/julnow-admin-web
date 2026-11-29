import { useState } from 'react'

// The photo when there is one. With no photo, or when it cannot load, a grey person (head and shoulders).
export default function Avatar({ src, size = 32 }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const showPhoto = src && src !== failedSrc

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-subtle text-muted"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {showPhoto ? (
        <img src={src} alt="" className="size-full object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <svg viewBox="0 0 24 24" className="size-full" fill="currentColor">
          <circle cx="12" cy="9" r="4.5" />
          <path d="M3 24c0-5.5 4-9 9-9s9 3.5 9 9z" />
        </svg>
      )}
    </span>
  )
}
