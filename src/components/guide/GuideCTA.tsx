import { GuideSignupButton } from './GuideSignupButton'

export function GuideCTA({ html }: { html: string }) {
  return (
    <div className="not-prose my-10 rounded-card bg-as-ink px-6 py-8 text-white sm:px-8">
      <div
        className="[&_h3]:font-display [&_h3]:text-[1.875rem] [&_h3]:font-extrabold [&_h3]:leading-tight [&_p]:mt-2 [&_p]:max-w-lg [&_p]:text-as-cream/80"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <GuideSignupButton className="mt-6" />
    </div>
  )
}
