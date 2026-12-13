import { useState } from 'react'
import { Link } from 'react-router-dom'
import BrandMark from '../../../../shared/components/BrandMark.jsx'
import Icon from '../../../../shared/components/Icon.jsx'
import IconButton from '../../../../shared/components/IconButton.jsx'
import useTheme from '../../../../shared/hooks/useTheme.js'

function MarketingNavbar() {
  const [isMenuOpen, setMenuOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="relative z-20 border-b border-marketing-line/70 bg-marketing-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-gutter">
        <Link
          aria-label="Downboot AI home"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
          onClick={closeMenu}
          to="/"
        >
          <span className="flex items-center gap-2">
            <BrandMark />
            <span className="rounded-md border border-marketing-line px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-marketing-muted">
              AI
            </span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          <a
            className="text-sm text-marketing-muted transition hover:text-marketing-ink"
            href="#features"
          >
            Features
          </a>
          <a
            className="text-sm text-marketing-muted transition hover:text-marketing-ink"
            href="#preview"
          >
            Preview
          </a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <IconButton
            className="text-marketing-muted hover:bg-marketing-raised hover:text-marketing-ink"
            icon={theme === 'dark' ? 'sun' : 'moon'}
            label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={toggleTheme}
            pressed={theme === 'dark'}
          />
          <Link
            className="rounded-lg px-3 py-2 text-sm font-medium text-marketing-muted transition hover:text-marketing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
            to="/login"
          >
            Sign in
          </Link>
          <Link
            className="rounded-lg bg-marketing-ink px-4 py-2.5 text-sm font-semibold text-marketing-bg transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
            to="/register"
          >
            Get started
          </Link>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <IconButton
            className="text-marketing-muted hover:bg-marketing-raised hover:text-marketing-ink"
            icon={theme === 'dark' ? 'sun' : 'moon'}
            label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={toggleTheme}
            pressed={theme === 'dark'}
          />
          <button
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="grid h-10 w-10 place-items-center rounded-xl text-marketing-muted transition hover:bg-marketing-raised hover:text-marketing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <Icon className="h-5 w-5" name={isMenuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-marketing-line bg-marketing-bg px-gutter py-4 md:hidden"
        >
          <a
            className="block rounded-lg px-3 py-3 text-sm text-marketing-muted hover:bg-marketing-raised hover:text-marketing-ink"
            href="#features"
            onClick={closeMenu}
          >
            Features
          </a>
          <a
            className="block rounded-lg px-3 py-3 text-sm text-marketing-muted hover:bg-marketing-raised hover:text-marketing-ink"
            href="#preview"
            onClick={closeMenu}
          >
            Preview
          </a>
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-marketing-line pt-4">
            <Link
              className="rounded-lg border border-marketing-line px-3 py-2.5 text-center text-sm font-medium text-marketing-ink"
              onClick={closeMenu}
              to="/login"
            >
              Sign in
            </Link>
            <Link
              className="rounded-lg bg-marketing-ink px-3 py-2.5 text-center text-sm font-semibold text-marketing-bg"
              onClick={closeMenu}
              to="/register"
            >
              Get started
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}

export default MarketingNavbar
