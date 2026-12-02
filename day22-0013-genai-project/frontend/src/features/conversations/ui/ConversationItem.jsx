import Icon from '../../../shared/components/Icon.jsx'

function ConversationItem({ active = false, title }) {
  return (
    <button
      aria-current={active ? 'page' : undefined}
      className={`group flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
        active
          ? 'bg-surface font-medium text-ink shadow-sm'
          : 'text-muted hover:bg-hover hover:text-ink'
      }`}
      type="button"
    >
      <span className="min-w-0 flex-1 truncate">{title}</span>
      <Icon
        className="h-4 w-4 shrink-0 opacity-0 transition group-hover:opacity-100"
        name="more"
      />
    </button>
  )
}

export default ConversationItem
