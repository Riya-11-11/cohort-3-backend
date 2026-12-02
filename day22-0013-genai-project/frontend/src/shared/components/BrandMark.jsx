import Icon from './Icon.jsx'

function BrandMark({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-white">
        <Icon className="h-5 w-5" name="sparkles" />
      </span>
      {!compact && <span className="text-base font-semibold tracking-tight text-ink">Downboot</span>}
    </span>
  )
}

export default BrandMark
