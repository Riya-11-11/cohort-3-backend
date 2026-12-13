import { Link } from 'react-router-dom'
import BrandMark from '../../../../shared/components/BrandMark.jsx'

function LandingFooter() {
  return (
    <footer className="border-t border-marketing-line/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-gutter py-7 sm:flex-row sm:items-center sm:justify-between">
        <Link
          aria-label="Downboot AI home"
          className="w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
          to="/"
        >
          <span className="flex items-center gap-2">
            <BrandMark />
            <span className="rounded-md border border-marketing-line px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-marketing-muted">
              AI
            </span>
          </span>
        </Link>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3">
          <a className="text-xs text-marketing-muted transition hover:text-marketing-ink" href="#features">
            Features
          </a>
          <a className="text-xs text-marketing-muted transition hover:text-marketing-ink" href="#preview">
            Preview
          </a>
          <Link className="text-xs text-marketing-muted transition hover:text-marketing-ink" to="/login">
            Sign in
          </Link>
          <Link className="text-xs text-marketing-muted transition hover:text-marketing-ink" to="/register">
            Get started
          </Link>
        </nav>
        <p className="text-xs text-marketing-muted">© Downboot AI</p>
      </div>
    </footer>
  )
}

export default LandingFooter
