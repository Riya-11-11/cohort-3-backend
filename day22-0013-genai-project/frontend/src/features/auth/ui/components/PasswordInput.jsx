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
          className="rounded text-xs font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
