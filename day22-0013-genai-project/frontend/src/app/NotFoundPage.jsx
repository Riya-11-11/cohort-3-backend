import { Link } from 'react-router-dom'
import BrandMark from '../shared/components/BrandMark.jsx'

function NotFoundPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-marketing-bg px-6 text-marketing-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/10 blur-[100px]" />
      </div>
      <section className="relative w-full max-w-md rounded-[1.75rem] border border-marketing-line bg-marketing-panel/90 p-8 text-center shadow-landing backdrop-blur-xl sm:p-10">
        <div className="flex justify-center">
          <BrandMark />
        </div>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-electric">
          404 · Not found
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">This page wandered off.</h1>
        <p className="mt-3 text-sm leading-6 text-marketing-muted">
          The link may be out of date, or the page may have moved.
        </p>
        <Link
          className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-indigo-500 to-electric px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
          to="/"
        >
          Return home
        </Link>
      </section>
    </main>
  )
}

export default NotFoundPage
