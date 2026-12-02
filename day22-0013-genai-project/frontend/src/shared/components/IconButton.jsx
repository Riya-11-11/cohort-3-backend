import Icon from './Icon.jsx'

function IconButton({ icon, label, onClick, className = '', pressed }) {
  return (
    <button
      aria-label={label}
      aria-pressed={pressed}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
      onClick={onClick}
      type="button"
    >
      <Icon name={icon} />
    </button>
  )
}

export default IconButton
