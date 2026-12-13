import { useDispatch, useSelector } from 'react-redux'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../authSlice.js'
import AuthLayout from './AuthLayout.jsx'
import Button from './components/Button.jsx'
import Input from './components/Input.jsx'
import PasswordInput from './components/PasswordInput.jsx'

function RegisterPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isLoading = useSelector((state) => state.auth.requestStatus === 'pending')
  const error = useSelector((state) => state.auth.error)
  const [formError, setFormError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) {
      return
    }

    const formData = new FormData(event.currentTarget)
    if (formData.get('password') !== formData.get('confirm-password')) {
      setFormError('Passwords do not match.')
      return
    }

    setFormError(null)
    const result = await dispatch(
      register({
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
      }),
    )

    if (register.fulfilled.match(result)) {
      navigate('/app', { replace: true })
    }
  }

  return (
    <AuthLayout
      description="Create an account to make space for your next idea."
      eyebrow="Get started"
      title="Create your account"
    >
      <form
        aria-busy={isLoading}
        className="space-y-5"
        onSubmit={handleSubmit}
      >
        <Input
          autoComplete="name"
          id="register-name"
          label="Full name"
          name="name"
          placeholder="Your name"
          required
        />
        <Input
          autoComplete="email"
          id="register-email"
          label="Email address"
          name="email"
          placeholder="you@example.com"
          required
          type="email"
        />
        <PasswordInput
          autoComplete="new-password"
          id="register-password"
          label="Password"
          name="password"
          required
        />
        <PasswordInput
          autoComplete="new-password"
          id="register-confirm-password"
          label="Confirm password"
          name="confirm-password"
          required
        />
        {(formError || error) && (
          <p className="rounded-xl border border-auth-error/25 bg-auth-error/10 px-3.5 py-3 text-sm text-auth-error" role="alert">
            {formError || error}
          </p>
        )}
        <Button className="mt-1" disabled={isLoading}>
          {isLoading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 border-t border-marketing-line pt-5 text-center text-sm text-marketing-muted">
        Already have an account?{' '}
        <Link className="font-semibold text-auth-link hover:underline" to="/login">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default RegisterPage
