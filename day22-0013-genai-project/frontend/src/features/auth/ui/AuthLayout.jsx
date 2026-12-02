import { Link } from 'react-router-dom'
import BrandMark from '../../../shared/components/BrandMark.jsx'
import IconButton from '../../../shared/components/IconButton.jsx'
import useTheme from '../../../shared/hooks/useTheme.js'

function AuthLayout({ eyebrow, title, description, children }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <main className="relative min-h-dvh bg-canvas text-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-dvh max-w-7xl flex-col px-5 py-5 sm:px-8 sm:py-7">
        <header className="flex items-center justify-between">
          <Link
            aria-label="Downboot home"
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            to="/"
          >
            <BrandMark />
          </Link>
          <IconButton
            className="border border-line bg-surface/70"
            icon={theme === 'dark' ? 'sun' : 'moon'}
            label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={toggleTheme}
            pressed={theme === 'dark'}
          />
        </header>

        <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
          <section
            aria-labelledby="auth-title"
            className="w-full max-w-[440px] rounded-3xl border border-line bg-surface/95 p-6 shadow-[var(--shadow-composer)] sm:p-8"
          >
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">{eyebrow}</p>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-[28px]" id="auth-title">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
            </div>
            {children}
          </section>
        </div>
      </div>
    </main>
  )
}

export default AuthLayout
