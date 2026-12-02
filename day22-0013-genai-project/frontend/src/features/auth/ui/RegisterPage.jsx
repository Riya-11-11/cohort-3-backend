import { Link } from 'react-router-dom'
import AuthLayout from './AuthLayout.jsx'
import Button from './components/Button.jsx'
import Input from './components/Input.jsx'
import PasswordInput from './components/PasswordInput.jsx'

function RegisterPage() {
  return (
    <AuthLayout
      description="Create an account to make space for your next idea."
      eyebrow="Get started"
      title="Create your account"
    >
      <form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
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
        <Button className="mt-1">Create account</Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link className="font-semibold text-accent hover:underline" to="/login">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default RegisterPage
