import { DocIcon } from '@/components/DocIcon'
import Link from 'next/link'

/**
 * "Start here" diagnostics block: a highlighted panel with a short intro and a
 * row of numbered step cards. Each step can link to a section (href) and/or
 * show the relevant command.
 *
 * @param {string} [eyebrow='Start here'] - Small uppercase label
 * @param {string} title - Panel title (e.g. "Collect diagnostics first")
 * @param {string} [id] - Optional id for the title anchor
 * @param {string} [description] - Intro text below the title
 * @param {Array<{label: string, title: string, command?: string, href?: string, hint?: string}>} steps
 */
export function TroubleshootingStart({
  eyebrow = 'Start here',
  title,
  id,
  description,
  steps = [],
}) {
  return (
    <section className="not-prose help-intro">
      <p className="mono-label">{eyebrow}</p>
      {title && <h2 id={id}>{title}</h2>}
      {description && <p>{description}</p>}
      {steps.length > 0 && (
        <div className="diagnostics">
          {steps.map((step) => {
            const Step = step.href ? Link : 'div'
            return (
              <Step key={step.title} href={step.href}>
                <span className="mono-label">{step.label}</span>
                <h3>
                  {step.title}
                  {step.href && <DocIcon name="arrow" />}
                </h3>
                {step.command && <code>{step.command}</code>}
                {step.hint && <p>{step.hint}</p>}
              </Step>
            )
          })}
        </div>
      )}
    </section>
  )
}
