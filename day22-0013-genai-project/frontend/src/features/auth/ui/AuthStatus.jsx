import { useDispatch, useSelector } from 'react-redux'
import { restoreSession } from '../authSlice.js'
import Button from './components/Button.jsx'

function AuthStatus({ error = false }) {
  const dispatch = useDispatch()
  const message = useSelector((state) => state.auth.error)

  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-5 text-ink">
      <section className="max-w-md text-center">
        {error ? (
          <>
            <p className="text-sm text-muted" role="alert">
              {message || 'Unable to verify your session.'}
            </p>
            <Button className="mt-5" onClick={() => dispatch(restoreSession())}>
              Try again
            </Button>
          </>
        ) : (
          <p aria-live="polite" className="text-sm text-muted" role="status">
            Checking your session…
          </p>
        )}
      </section>
    </main>
  )
}

export default AuthStatus
