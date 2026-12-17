function Button({ children, className = '', type = 'submit', ...props }) {
  return (
    <button
      className={`inline-flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-violet-500 via-indigo-500 to-electric px-4 text-sm font-semibold text-white shadow-lg shadow-electric/15 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:shadow-lg ${className}`}
      type={type}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
