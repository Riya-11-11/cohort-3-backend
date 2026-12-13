import Icon from '../../../shared/components/Icon.jsx'

function WelcomeState({ hint }) {
  return (
    <div className="relative isolate my-auto flex w-full flex-col items-center px-3 py-10 text-center sm:px-8 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(113,139,255,0.12),transparent_68%)] blur-2xl sm:h-80 sm:w-80"
      />
      <div className="relative mb-7 grid h-[4.5rem] w-[4.5rem] place-items-center rounded-[1.5rem] border border-violet/25 bg-gradient-to-br from-violet/20 via-electric/15 to-cyan/10 text-violet shadow-[0_16px_48px_rgb(91_124_250_/_16%)] ring-1 ring-white/5">
        <span
          aria-hidden="true"
          className="absolute -inset-2 rounded-[1.75rem] border border-violet/15"
        />
        <span
          aria-hidden="true"
          className="absolute -inset-4 rounded-[2rem] border border-electric/10"
        />
        <Icon className="relative h-8 w-8" name="sparkles" />
      </div>
      <p className="inline-flex items-center gap-2 rounded-full border border-marketing-line/80 bg-marketing-panel/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-marketing-muted shadow-sm sm:text-[11px]">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_10px_rgb(98_220_232_/_55%)]" />
        A space for clear thinking
      </p>
      <h2 className="mt-5 max-w-2xl text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-marketing-ink sm:text-4xl lg:text-[2.75rem]">
        Good ideas start with a <span className="landing-gradient-text">question.</span>
      </h2>
      <p className="mt-4 max-w-lg text-sm leading-7 text-marketing-muted sm:text-base">
        Explore a thought, bring shape to an idea, or simply see where a question leads.
      </p>
      <p className="mt-3 max-w-md text-xs leading-6 text-marketing-muted/80 sm:text-sm">
        {hint}
      </p>
    </div>
  )
}

export default WelcomeState
