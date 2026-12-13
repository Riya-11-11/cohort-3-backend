import heroImage from '../../../../assets/hero.png'
import Icon from '../../../../shared/components/Icon.jsx'

function LandingHeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex aspect-square w-full max-w-[530px] items-center justify-center lg:ml-auto"
    >
      <div className="absolute inset-[10%] rounded-full bg-electric/15 blur-[80px]" />
      <div className="absolute inset-[14%] rounded-full border border-marketing-line/70" />
      <div className="absolute inset-[23%] rounded-full border border-marketing-line/70" />
      <div className="absolute left-[8%] top-[25%] h-2 w-2 rounded-full bg-cyan shadow-[0_0_18px_var(--color-cyan)]" />
      <div className="absolute right-[11%] top-[34%] h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_18px_var(--color-violet)]" />
      <div className="absolute bottom-[19%] left-[28%] h-1.5 w-1.5 rounded-full bg-electric shadow-[0_0_18px_var(--color-electric)]" />

      <div className="landing-float relative z-10 grid h-[72%] w-[72%] place-items-center">
        <div className="absolute inset-[3%] rounded-[36%] bg-gradient-to-br from-violet/30 via-electric/15 to-cyan/20 blur-2xl" />
        <div className="relative grid h-full w-full place-items-center rounded-[34%] border border-marketing-line/80 bg-marketing-panel/80 shadow-landing backdrop-blur-xl">
          <img
            alt=""
            className="relative z-10 w-[72%] select-none drop-shadow-[0_24px_36px_rgb(110_85_255_/_25%)]"
            draggable="false"
            src={heroImage}
          />
          <div className="absolute bottom-[15%] left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-marketing-line bg-marketing-bg/90 px-3 py-2 text-xs font-medium text-marketing-muted shadow-lg backdrop-blur">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-violet/15 text-violet">
              <Icon className="h-3 w-3" name="sparkles" />
            </span>
            Ideas, in motion
          </div>
        </div>
      </div>

      <div className="absolute right-[1%] top-[17%] rounded-2xl border border-marketing-line bg-marketing-panel/90 px-4 py-3 shadow-landing backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-cyan/10 text-cyan">
            <Icon className="h-4 w-4" name="message" />
          </span>
          <span>
            <span className="block text-xs font-semibold text-marketing-ink">Ask freely</span>
            <span className="mt-0.5 block text-[10px] text-marketing-muted">Follow your curiosity</span>
          </span>
        </div>
      </div>

      <div className="absolute bottom-[17%] left-0 rounded-2xl border border-marketing-line bg-marketing-panel/90 px-4 py-3 shadow-landing backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-violet/10 text-violet">
            <Icon className="h-4 w-4" name="layers" />
          </span>
          <span>
            <span className="block text-xs font-semibold text-marketing-ink">Keep exploring</span>
            <span className="mt-0.5 block text-[10px] text-marketing-muted">One thought at a time</span>
          </span>
        </div>
      </div>
    </div>
  )
}

export default LandingHeroVisual
