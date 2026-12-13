import BrandMark from '../../../../shared/components/BrandMark.jsx'
import Icon from '../../../../shared/components/Icon.jsx'

function ProductPreview() {
  return (
    <div
      aria-label="Static preview of the Downboot AI chat workspace"
      className="relative mx-auto max-w-5xl rounded-panel border border-marketing-line bg-marketing-panel p-2 shadow-landing sm:p-3"
      role="img"
    >
      <div className="overflow-hidden rounded-[1.1rem] border border-marketing-line/80 bg-marketing-bg">
        <div className="flex min-h-[360px] sm:min-h-[440px]">
          <aside className="hidden w-52 shrink-0 border-r border-marketing-line/80 bg-marketing-panel/70 p-4 sm:block">
            <div className="flex items-center justify-between">
              <BrandMark />
              <span className="rounded-md border border-marketing-line px-1 py-0.5 text-[9px] font-semibold text-marketing-muted">
                AI
              </span>
            </div>
            <div className="mt-7 flex items-center gap-2 rounded-xl border border-marketing-line bg-marketing-raised px-3 py-2 text-[10px] font-medium text-marketing-ink">
              <Icon className="h-3.5 w-3.5" name="plus" />
              New chat
            </div>
            <p className="mt-7 px-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-marketing-muted">
              Recent
            </p>
            <div className="mt-3 space-y-2">
              <div className="rounded-lg bg-marketing-raised px-2.5 py-2 text-[10px] text-marketing-ink">
                A new perspective
              </div>
              <div className="truncate px-2.5 py-2 text-[10px] text-marketing-muted">
                Notes for the week ahead
              </div>
              <div className="truncate px-2.5 py-2 text-[10px] text-marketing-muted">
                Understanding the cosmos
              </div>
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-12 shrink-0 items-center justify-between border-b border-marketing-line/80 px-4 sm:px-6">
              <span className="text-[11px] font-medium text-marketing-ink">A new perspective</span>
              <span className="rounded-lg border border-marketing-line px-2.5 py-1 text-[9px] text-marketing-muted">
                Downboot AI
              </span>
            </header>
            <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-5 px-4 py-7 sm:px-8">
              <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-electric/20 px-4 py-3 text-[11px] leading-5 text-marketing-ink">
                How can I look at a familiar problem in a new way?
              </div>
              <div className="flex items-start gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-violet/15 text-violet">
                  <Icon className="h-4 w-4" name="sparkles" />
                </span>
                <div className="pt-1">
                  <p className="text-[10px] font-semibold text-marketing-ink">Downboot AI</p>
                  <div className="mt-2 space-y-2">
                    <div className="h-2 w-56 max-w-full rounded-full bg-marketing-raised" />
                    <div className="h-2 w-72 max-w-full rounded-full bg-marketing-raised" />
                    <div className="h-2 w-48 max-w-full rounded-full bg-marketing-raised" />
                  </div>
                  <div className="mt-4 flex gap-2">
                    <span className="h-5 w-16 rounded-full border border-marketing-line bg-marketing-panel" />
                    <span className="h-5 w-24 rounded-full border border-marketing-line bg-marketing-panel" />
                  </div>
                </div>
              </div>
            </div>
            <div className="mx-auto mb-4 w-full max-w-xl px-4 sm:px-8">
              <div className="flex h-14 items-center justify-between rounded-2xl border border-marketing-line bg-marketing-panel px-4 shadow-lg">
                <span className="text-[10px] text-marketing-muted">Ask anything...</span>
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-electric text-white">
                  <Icon className="h-4 w-4" name="arrowUp" />
                </span>
              </div>
              <p className="mt-2 text-center text-[8px] text-marketing-muted">
                A static preview of the workspace
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductPreview
