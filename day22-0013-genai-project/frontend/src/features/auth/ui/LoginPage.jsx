import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../authSlice.js'
import AuthLayout from './AuthLayout.jsx'
import Button from './components/Button.jsx'
import Input from './components/Input.jsx'
import PasswordInput from './components/PasswordInput.jsx'

function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isLoading = useSelector((state) => state.auth.requestStatus === 'pending')
  const error = useSelector((state) => state.auth.error)

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) {
      return
    }

    const formData = new FormData(event.currentTarget)
    const result = await dispatch(
      login({
        email: formData.get('email'),
        password: formData.get('password'),
      }),
    )

    if (login.fulfilled.match(result)) {
      navigate('/', { replace: true })
    }
  }

  return (
    <AuthLayout
      description="Sign in to continue to your Downboot workspace."
      eyebrow="Welcome back"
      title="Sign in to Downboot"
    >
      <form
        aria-busy={isLoading}
        className="space-y-5"
        onSubmit={handleSubmit}
      >
        <Input
          autoComplete="email"
          id="login-email"
          label="Email address"
          name="email"
          placeholder="you@example.com"
          required
          type="email"
        />
        <PasswordInput
          autoComplete="current-password"
          id="login-password"
          label="Password"
          name="password"
          required
        />
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        <Button className="mt-1" disabled={isLoading}>
          {isLoading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New to Downboot?{' '}
        <Link className="font-semibold text-accent hover:underline" to="/register">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}

export default LoginPage
