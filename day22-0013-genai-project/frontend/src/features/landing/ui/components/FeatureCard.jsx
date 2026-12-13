import Icon from '../../../../shared/components/Icon.jsx'

function FeatureCard({ description, icon, title }) {
  return (
    <article className="group rounded-panel border border-marketing-line bg-marketing-panel p-5 transition duration-200 hover:-translate-y-1 hover:border-electric/40 hover:shadow-landing sm:p-6">
      <div className="grid h-11 w-11 place-items-center rounded-2xl border border-violet/15 bg-gradient-to-br from-violet/15 to-electric/10 text-violet transition group-hover:border-violet/30">
        <Icon className="h-5 w-5" name={icon} />
      </div>
      <h3 className="mt-5 text-base font-semibold tracking-tight text-marketing-ink">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-marketing-muted">{description}</p>
    </article>
  )
}

export default FeatureCard
