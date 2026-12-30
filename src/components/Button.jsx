import Link from 'next/link'
import clsx from 'clsx'

import { DocIcon } from '@/components/DocIcon'

export function Button({
  variant = 'primary',
  className,
  children,
  arrow,
  ...props
}) {
  const Component = props.href ? Link : 'button'

  return (
    <Component
      className={clsx('not-prose docs-button', className)}
      data-variant={variant}
      {...props}
    >
      {arrow === 'left' && <DocIcon name="back" className="shrink-0" />}
      {children}
      {arrow === 'right' && <DocIcon name="arrow" className="shrink-0" />}
    </Component>
  )
}
