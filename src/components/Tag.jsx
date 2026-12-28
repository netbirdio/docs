const valueColorMap = {
  get: 'emerald',
  post: 'sky',
  put: 'amber',
  patch: 'amber',
  delete: 'rose',
}

export function Tag({
  children,
  variant = 'medium',
  color = valueColorMap[children.toLowerCase()] ?? 'emerald',
}) {
  return (
    <span className="api-tag" data-color={color} data-size={variant}>
      {children}
    </span>
  )
}
