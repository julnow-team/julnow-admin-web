import Avatar from './Avatar'

// Photo, name and email of a person in a table. Some lists have no photo or email.
export default function UserCell({ user }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar src={user.avatarUrl} />
      <div className="min-w-0">
        <p className="truncate text-ink">{user.fullName}</p>
        {user.email && <p className="truncate text-caption text-muted">{user.email}</p>}
      </div>
    </div>
  )
}
