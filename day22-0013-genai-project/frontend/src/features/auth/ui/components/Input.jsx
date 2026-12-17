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
      <label className="mb-2 block text-sm font-medium text-marketing-ink" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <input
          autoComplete={autoComplete}
          className={`h-12 w-full rounded-xl border border-marketing-line bg-marketing-bg/70 px-3.5 text-sm text-marketing-ink outline-none transition duration-200 placeholder:text-marketing-muted/75 hover:border-marketing-line focus:border-electric/60 focus:bg-marketing-bg focus:ring-4 focus:ring-electric/10 ${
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
