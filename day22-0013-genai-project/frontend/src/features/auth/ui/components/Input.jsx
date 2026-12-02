function Input({
  autoComplete,
  id,
  label,
  name,
  placeholder,
  required = false,
  type = 'text',
  trailing,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-ink" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <input
          autoComplete={autoComplete}
          className={`h-11 w-full rounded-xl border border-line bg-control px-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-accent/50 focus:bg-surface focus:ring-4 focus:ring-accent/10 ${
            trailing ? 'pr-16' : ''
          }`}
          id={id}
          name={name}
          placeholder={placeholder}
          required={required}
          type={type}
        />
        {trailing && (
          <span className="absolute inset-y-0 right-3 flex items-center">{trailing}</span>
        )}
      </div>
    </div>
  )
}

export default Input
