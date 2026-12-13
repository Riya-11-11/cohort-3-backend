import { Link } from 'react-router-dom'
import Icon from '../../../shared/components/Icon.jsx'
import FeatureCard from './components/FeatureCard.jsx'
import LandingFooter from './components/LandingFooter.jsx'
import LandingHeroVisual from './components/LandingHeroVisual.jsx'
import MarketingNavbar from './components/MarketingNavbar.jsx'
import ProductPreview from './components/ProductPreview.jsx'

const features = [
  {
    icon: 'message',
    title: 'Thoughtful conversations',
    description:
      'Explore questions, shape ideas, and keep the conversation focused on what matters.',
  },
  {
    icon: 'bolt',
    title: 'A faster-feeling flow',
    description:
      'A clean, responsive workspace helps you move from a question to your next step.',
  },
  {
    icon: 'clock',
    title: 'Conversation history',
    description:
      'Return to your saved conversations and pick up where your thinking left off.',
  },
  {
    icon: 'layers',
    title: 'Made for modern AI',
    description:
      'A calm, capable interface puts AI-assisted exploration at the center of your workspace.',
  },
]

function LandingPage() {
  return (
    <main className="landing-page min-h-screen scroll-smooth overflow-hidden bg-marketing-bg text-marketing-ink">
      <div
        aria-hidden="true"
        className="landing-grid pointer-events-none absolute inset-x-0 top-0 h-[760px]"
      />
      <MarketingNavbar />

      <section
        aria-labelledby="landing-title"
        className="relative mx-auto grid max-w-7xl items-center gap-12 px-gutter pb-20 pt-16 sm:pb-24 sm:pt-24 lg:min-h-[660px] lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:pb-28 lg:pt-20"
        id="top"
      >
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-marketing-line bg-marketing-panel/80 px-3.5 py-2 text-xs font-medium text-marketing-muted shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_12px_var(--color-cyan)]" />
            A clearer space to think with AI
          </div>
          <h1
            aria-label="Big questions. Better conversations."
            className="mt-7 max-w-[13ch] text-5xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-[4.5rem]"
            id="landing-title"
          >
            Big questions.
            <span className="landing-gradient-text block">Better conversations.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-marketing-muted sm:text-lg sm:leading-8">
            Meet Downboot AI: a thoughtful place to explore ideas, work through
            questions, and keep your conversations close.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-indigo-500 to-electric px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/20 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
              to="/register"
            >
              Start chatting
              <Icon className="h-4 w-4" name="arrowUp" />
            </Link>
            <a
              className="inline-flex h-12 items-center justify-center rounded-xl border border-marketing-line bg-marketing-panel/75 px-5 text-sm font-semibold text-marketing-ink transition hover:border-electric/50 hover:bg-marketing-raised focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
              href="#features"
            >
              Explore features
            </a>
          </div>
          <p className="mt-5 text-xs text-marketing-muted">
            A focused workspace for your next idea.
          </p>
        </div>
        <LandingHeroVisual />
      </section>

      <section
        aria-labelledby="preview-title"
        className="relative mx-auto max-w-7xl px-gutter pb-section"
        id="preview"
      >
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric">
            Your ideas, in focus
          </p>
          <h2
            className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            id="preview-title"
          >
            A workspace that gets out of your way.
          </h2>
          <p className="mt-4 text-sm leading-7 text-marketing-muted sm:text-base">
            A simple, composed interface for asking, exploring, and revisiting
            the things you are curious about.
          </p>
        </div>
        <ProductPreview />
      </section>

      <section
        aria-labelledby="features-title"
        className="relative border-y border-marketing-line/70 bg-marketing-panel/45"
        id="features"
      >
        <div className="mx-auto max-w-7xl px-gutter py-section">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-12 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric">
                Designed around you
              </p>
              <h2
                className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
                id="features-title"
              >
                Less friction. More room to think.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-marketing-muted">
              The essentials for a focused AI conversation, brought together in
              one welcoming workspace.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-gutter py-section">
        <div className="relative overflow-hidden rounded-panel border border-marketing-line bg-marketing-panel px-6 py-12 text-center shadow-landing sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-48 w-[min(80%,34rem)] -translate-x-1/2 rounded-full bg-violet/20 blur-[90px]"
          />
          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl border border-violet/30 bg-violet/10 text-violet">
              <Icon className="h-5 w-5" name="sparkles" />
            </div>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
              Your next idea starts with a question.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-marketing-muted sm:text-base">
              Open a conversation and see where your curiosity takes you.
            </p>
            <Link
              className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-indigo-500 to-electric px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/20 transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
              to="/register"
            >
              Get started
              <Icon className="h-4 w-4" name="arrowUp" />
            </Link>
          </div>
        </div>
      </section>

      <LandingFooter />
    </main>
  )
}

export default LandingPage
