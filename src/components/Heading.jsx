import { DocIcon } from '@/components/DocIcon'
import { Tag } from '@/components/Tag'

export function Heading({
  level = 2,
  children,
  id,
  tag,
  label,
  anchor = true,
  ...props
}) {
  const Component = `h${level}`

  return (
    <>
      {(tag || label) && (
        <div className="api-endpoint">
          {tag && <Tag>{tag}</Tag>}
          {label && <span>{label}</span>}
        </div>
      )}
      <Component id={id} {...props}>
        {anchor && id ? (
          <a href={`#${id}`} className="heading-anchor">
            <DocIcon name="link" size={18} />
            {children}
          </a>
        ) : (
          children
        )}
      </Component>
    </>
  )
}
