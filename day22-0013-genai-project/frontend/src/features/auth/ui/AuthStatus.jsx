import { useDispatch, useSelector } from 'react-redux'
// useDispatch we use to send actions to the redux
// useSelector helps to read data from redux
import { restoreSession } from '../authSlice.js'
//it reverifies the session and restores it if valid
import Button from './components/Button.jsx'
import BrandMark from '../../../shared/components/BrandMark.jsx'

function AuthStatus({ error = false }) {
  const dispatch = useDispatch()
  const message = useSelector((state) => state.auth.error)

  return (
    <main className="auth-page relative grid min-h-dvh place-items-center overflow-hidden bg-marketing-bg px-5 text-marketing-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="auth-glow absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/10 blur-[100px]" />
      </div>
      <section className="auth-card relative w-full max-w-md rounded-[1.75rem] border border-marketing-line bg-marketing-panel/90 p-8 text-center shadow-landing backdrop-blur-xl">
        <div className="mb-8 flex justify-center">
          <BrandMark />
        </div>
        {error ? (
          <>
            <p className="text-sm text-marketing-muted" role="alert">
              {message || 'Unable to verify your session.'}
            </p>
            <Button className="mt-5" onClick={() => dispatch(restoreSession())}>
              Try again
            </Button>
          </>
        ) : (
          <div aria-live="polite" className="flex items-center justify-center gap-3 text-sm text-marketing-muted" role="status">
            <span aria-hidden="true" className="auth-spinner h-4 w-4 rounded-full border-2 border-electric/25 border-t-electric" />
            Checking your session…
          </div>
        )}
      </section>
    </main>
  )
}

export default AuthStatus
