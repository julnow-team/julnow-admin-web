import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { photoUrl } from '../../api/client'
import Badge from '../../components/Badge'
import { useI18n } from '../../lib/i18n'

// One photo. A missing or broken photo shows a grey box with an icon.
function Photo({ url, className }) {
  const [failedUrl, setFailedUrl] = useState(null)

  if (!url || url === failedUrl) {
    return (
      <span className={`flex items-center justify-center bg-subtle text-muted ${className}`}>
        <ImageOff size={20} />
      </span>
    )
  }
  return <img src={photoUrl(url)} alt="" className={`object-cover ${className}`} onError={() => setFailedUrl(url)} />
}

// The cover and the thumbnails of a listing. A photo that matches another listing has a red border.
// Give it a key (the listing id), so it starts on the first photo for each listing.
export default function ListingPhotos({ photos }) {
  const { t } = useI18n()
  const [index, setIndex] = useState(0)

  if (photos.length === 0) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg bg-subtle text-sm text-muted">
        <ImageOff size={24} />
        {t('listings.photos.none')}
      </div>
    )
  }

  const current = photos[index]

  return (
    <div className="flex flex-col gap-2">
      <div className="relative overflow-hidden rounded-lg">
        <Photo url={current.url} className="aspect-video w-full" />
        {current.duplicate && (
          <span className="absolute top-2 left-2">
            <Badge tone="danger">{t('listings.photos.duplicate')}</Badge>
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {photos.map((photo, position) => (
          <button
            key={photo.id}
            type="button"
            aria-label={t('listings.photos.number', { number: position + 1 })}
            aria-current={position === index}
            onClick={() => setIndex(position)}
            className={`h-10 w-14 cursor-pointer overflow-hidden rounded-md border-2 ${
              position === index ? 'border-primary' : photo.duplicate ? 'border-danger' : 'border-transparent'
            }`}
          >
            <Photo url={photo.url} className="size-full" />
          </button>
        ))}
      </div>

      <p className="text-caption text-muted">{t('listings.photos.count', { current: index + 1, total: photos.length })}</p>
    </div>
  )
}
