import { Link } from 'react-router-dom'
import BrandMark from '../../../shared/components/BrandMark.jsx'
import Icon from '../../../shared/components/Icon.jsx'
import IconButton from '../../../shared/components/IconButton.jsx'
import useTheme from '../../../shared/hooks/useTheme.js'

function AuthLayout({ eyebrow, title, description, children }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <main className="auth-page relative min-h-dvh overflow-hidden bg-marketing-bg text-marketing-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="auth-glow auth-glow-left absolute -left-48 top-1/4 h-[28rem] w-[28rem] rounded-full bg-violet/10 blur-[120px]" />
        <div className="auth-glow auth-glow-right absolute -right-52 -top-48 h-[34rem] w-[34rem] rounded-full bg-electric/10 blur-[140px]" />
      </div>

      <div className="auth-content relative mx-auto flex min-h-dvh max-w-7xl flex-col px-5 py-5 sm:px-8 sm:py-7">
        <header className="flex items-center justify-between">
          <Link
            aria-label="Downboot AI home"
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
            to="/"
          >
            <span className="flex items-center gap-2.5">
              <BrandMark />
              <span className="rounded-md border border-marketing-line px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-marketing-muted">
                AI
              </span>
            </span>
          </Link>
          <IconButton
            className="border border-marketing-line bg-marketing-panel text-marketing-muted hover:bg-marketing-raised hover:text-marketing-ink"
            icon={theme === 'dark' ? 'sun' : 'moon'}
            label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={toggleTheme}
            pressed={theme === 'dark'}
          />
        </header>

        <div className="grid flex-1 items-center gap-10 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(400px,0.86fr)] lg:gap-16 lg:py-12">
          <aside className="auth-intro relative hidden min-h-[560px] flex-col justify-center lg:flex">
            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-marketing-line bg-marketing-panel/80 px-3.5 py-2 text-xs font-medium text-marketing-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_12px_var(--color-cyan)]" />
                A clearer space to think with AI
              </div>
              <h2 className="mt-7 max-w-[12ch] text-5xl font-semibold leading-[1.05] tracking-[-0.05em] xl:text-6xl">
                Bring your next idea into <span className="landing-gradient-text">focus.</span>
              </h2>
              <p className="mt-6 max-w-lg text-base leading-7 text-marketing-muted">
                Explore questions, work through your thoughts, and keep your
                conversations close in one calm workspace.
              </p>
            </div>

            <div
              aria-hidden="true"
              className="relative mt-10 flex h-64 items-center justify-center overflow-hidden"
            >
              <div className="auth-glow auth-orb-glow absolute h-56 w-56 rounded-full bg-electric/15 blur-[70px]" />
              <div className="auth-orbit auth-orbit-outer absolute h-64 w-64 rounded-full border border-marketing-line/80" />
              <div className="auth-orbit auth-orbit-inner absolute h-48 w-48 rounded-full border border-marketing-line/80" />
              <div className="auth-orb-core absolute h-32 w-32 rounded-full border border-violet/25 bg-gradient-to-br from-violet/15 via-electric/10 to-cyan/10 shadow-[0_0_70px_rgb(113_139_255_/_12%)]" />
              <div className="auth-orb-mark relative grid h-16 w-16 place-items-center rounded-2xl border border-violet/30 bg-marketing-panel/90 text-violet shadow-xl shadow-violet/10">
                <Icon className="h-7 w-7" name="sparkles" />
              </div>
              <span className="absolute left-[18%] top-[24%] h-2 w-2 rounded-full bg-cyan shadow-[0_0_16px_var(--color-cyan)]" />
              <span className="absolute right-[19%] top-[33%] h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_16px_var(--color-violet)]" />
              <span className="absolute bottom-[16%] left-[34%] h-1.5 w-1.5 rounded-full bg-electric shadow-[0_0_16px_var(--color-electric)]" />
            </div>

            <div className="relative z-10 mt-2 flex items-center gap-3 text-xs text-marketing-muted">
              <span className="grid h-8 w-8 place-items-center rounded-xl border border-marketing-line bg-marketing-panel text-cyan">
                <Icon className="h-4 w-4" name="message" />
              </span>
              A focused home for your ideas and conversations
            </div>
          </aside>

          <section
            aria-labelledby="auth-title"
            className="auth-card mx-auto w-full max-w-[460px] rounded-[1.75rem] border border-marketing-line bg-marketing-panel/95 p-6 shadow-landing backdrop-blur-xl sm:p-8 lg:mx-0"
          >
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric">{eyebrow}</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-marketing-ink sm:text-[34px]" id="auth-title">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-marketing-muted">{description}</p>
            </div>
            {children}
          </section>
        </div>
      </div>
    </main>
  )
}

export default AuthLayout
