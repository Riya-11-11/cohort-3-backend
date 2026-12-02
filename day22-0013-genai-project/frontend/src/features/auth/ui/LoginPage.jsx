import { Link } from 'react-router-dom'
import AuthLayout from './AuthLayout.jsx'
import Button from './components/Button.jsx'
import Input from './components/Input.jsx'
import PasswordInput from './components/PasswordInput.jsx'

function LoginPage() {
  return (
    <AuthLayout
      description="Sign in to continue to your Downboot workspace."
      eyebrow="Welcome back"
      title="Sign in to Downboot"
    >
      <form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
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
        <Button className="mt-1">Sign in</Button>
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
