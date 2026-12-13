import { useState } from 'react'
import Input from './Input.jsx'

function PasswordInput({ autoComplete, id, label = 'Password', name, required = false }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Input
      autoComplete={autoComplete}
      id={id}
      label={label}
      name={name}
      required={required}
      type={isVisible ? 'text' : 'password'}
      trailing={
        <button
          aria-label={`${isVisible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-pressed={isVisible}
          className="rounded-md px-1 py-1 text-xs font-medium text-marketing-muted transition hover:text-marketing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
          onClick={() => setIsVisible((visible) => !visible)}
          type="button"
        >
          {isVisible ? 'Hide' : 'Show'}
        </button>
      }
    />
  )
}

export default PasswordInput
