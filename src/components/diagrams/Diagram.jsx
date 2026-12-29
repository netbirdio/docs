import { createContext, useContext, useId } from 'react'
import { DiagramFrame } from './DiagramFrame'

const markerContext = createContext('')

// Monochrome, like the image diagrams: grey connectors, and ink for the
// connectors and boxes a diagram emphasizes. Orange is kept for the icon of an
// emphasized box, the way the images keep it for the brand mark.
const tone = { accent: 'var(--ink)', quiet: 'var(--quiet)' }
// DiagramFrame.module.css sets --box on dark only.
const outline =
  'var(--box, color-mix(in srgb, var(--ink) 82%, var(--ground)))'

// Box styling for diagrams that draw their own boxes, to match Node.
export function boxStyle(accent) {
  return {
    fill: 'var(--ground)',
    stroke: accent ? 'var(--box, var(--ink))' : outline,
    strokeWidth: accent ? 2 : 1.25,
  }
}

// Coordinates are in viewBox units. Nodes and labels are placed by their
// centers, so paths attach at x ± width/2 or y ± height/2.
export function Diagram({ title, description, width = 760, height, children }) {
  const id = useId()
  return (
    <DiagramFrame title={title} description={description} width={width}>
      {(expanded) => {
        const prefix = `${id}-${expanded ? 'full' : 'inline'}`
        return (
          <svg
            viewBox={`0 0 ${width} ${height}`}
            width="100%"
            role="img"
            aria-label={description || title}
            style={{ letterSpacing: 'normal' }}
          >
            <defs>
              {/* Hide the last few units of the line under each marker so
                  arrowheads clear the node outline, even on short paths. */}
              {['accent', 'quiet', 'gap'].map((color) => (
                <marker
                  key={color}
                  id={`${prefix}-${color}`}
                  viewBox="0 0 14 10"
                  markerWidth="14"
                  markerHeight="10"
                  markerUnits="userSpaceOnUse"
                  refX="14"
                  refY="5"
                  orient="auto-start-reverse"
                >
                  <path d="M8 5H14" stroke="var(--ground)" strokeWidth="3" />
                  {color !== 'gap' && (
                    <path d="M3 1.5 10 5 3 8.5Z" fill={tone[color]} />
                  )}
                </marker>
              ))}
            </defs>
            <markerContext.Provider value={prefix}>
              {children}
            </markerContext.Provider>
          </svg>
        )
      }}
    </DiagramFrame>
  )
}

export function Edge({ d, arrow = 'end', accent, dashed, branch, ...props }) {
  const prefix = useContext(markerContext)
  const color = accent ? 'accent' : 'quiet'
  const marker = `url(#${prefix}-${color})`
  return (
    <path
      d={d}
      stroke={tone[color]}
      strokeWidth={accent ? 1.6 : 1.3}
      strokeDasharray={dashed ? '5 5' : undefined}
      fill="none"
      markerStart={
        arrow === 'both' || arrow === 'start'
          ? marker
          : arrow === 'end' && !branch
          ? `url(#${prefix}-gap)`
          : undefined
      }
      markerEnd={arrow === 'both' || arrow === 'end' ? marker : undefined}
      {...props}
    />
  )
}

export function Label({
  x,
  y,
  size = 15,
  mono, // Mono is the default; kept so it is not passed to <text>.
  sans,
  quiet,
  accent,
  plate,
  anchor = 'middle',
  children,
  ...props
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline="central"
      fontSize={size}
      fontFamily={sans ? 'var(--sans)' : 'var(--mono)'}
      fill={quiet ? 'var(--quiet)' : 'var(--ink)'}
      fontWeight={accent ? 500 : undefined}
      paintOrder="stroke"
      stroke={plate ? 'var(--ground)' : 'none'}
      strokeWidth={plate ? 9 : 0}
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </text>
  )
}

export function Zone({ x, y, width, height, title }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="var(--ground)"
        stroke="var(--rule-strong)"
        strokeWidth="1"
      />
      {title && (
        <Label
          x={x + 14}
          y={y + 21}
          size={13}
          mono
          quiet
          anchor="start"
          letterSpacing=".5"
        >
          {title.toUpperCase()}
        </Label>
      )}
    </g>
  )
}

export function Node({
  x,
  y,
  width = 156,
  height = 60,
  title,
  detail,
  icon,
  accent,
  sans,
}) {
  const left = x - width / 2
  const textX = icon ? left + 44 : x
  const anchor = icon ? 'start' : 'middle'
  return (
    <g>
      <rect
        x={left}
        y={y - height / 2}
        width={width}
        height={height}
        {...boxStyle(accent)}
      />
      {icon && (
        <Icon x={left + 23} y={y} name={icon} size={21} accent={accent} />
      )}
      <Label
        x={textX}
        y={detail ? y - 10 : y}
        anchor={anchor}
        size={14}
        sans={sans}
      >
        {title}
      </Label>
      {detail && (
        <Label x={textX} y={y + 11} anchor={anchor} size={12} quiet>
          {detail}
        </Label>
      )}
    </g>
  )
}

const icons = {
  laptop: 'M4 5h16v12H4ZM1.5 20h21M8 9l2 2-2 2m4 0h4',
  server: 'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h2M6 17.5h2M11 6.5h1M11 17.5h1',
  database:
    'M4 6a8 3.5 0 1 0 16 0 8 3.5 0 1 0-16 0Zm0 0v12c0 4.5 16 4.5 16 0V6M4 12c0 4.5 16 4.5 16 0',
  router:
    'M3 14h18v7H3ZM6 17.5h2M11 17.5h2M12 14V9M8.5 8a5 5 0 0 1 7 0M6 5a8.5 8.5 0 0 1 12 0',
  user: 'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM4 21v-2a8 6 0 0 1 16 0v2Z',
  cloud: 'M7 19h11a4.5 4.5 0 0 0 .7-8.95A7 7 0 0 0 5 9.2 5 5 0 0 0 7 19Z',
  globe:
    'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0Zm0 0h20M12 2c-5 4-5 16 0 20 5-4 5-16 0-20Z',
  network: 'M9 2h6v6H9ZM2 16h6v6H2ZM16 16h6v6h-6ZM12 8v4m-7 4v-4h14v4',
  shield: 'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6ZM8 12l3 3 5-6',
  key: 'M9.5 10.5a6.5 6.5 0 1 1 4 4L11 17H8v3H3v-3l6.5-6.5ZM16 7h2',
  lock: 'M4 10h16v11H4ZM7 10V7a5 5 0 0 1 10 0v3M12 14v3',
  monitor: 'M2 4h20v13H2ZM12 17v4M7 21h10',
  box: 'M2 7 12 2l10 5v10l-10 5-10-5ZM2 7l10 5 10-5M12 12v10',
  app: 'M2 4h20v16H2ZM2 9h20M5 6.5h1m2 0h1',
  printer: 'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6ZM17 11.5h2',
  settings: 'M2 6h4m4 0h12M2 18h12m4 0h4M6 3h4v6H6ZM14 15h4v6h-4Z',
  signal: 'M4 20v-4m5 4v-8m6 8V8m5 12V4',
  check: 'M3 12l6 6L21 5',
  x: 'M5 5l14 14M19 5 5 19',
  proxy: 'M2 7h18m-5-5 5 5-5 5M22 17H4m5-5-5 5 5 5',
}

export function Icon({ x, y, name, size = 24, accent, ...props }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size / 24}) translate(-12 -12)`}
      fill="none"
      stroke={accent ? 'var(--accent)' : 'var(--ink)'}
      strokeWidth="1.6"
      {...props}
    >
      <path d={icons[name]} />
    </g>
  )
}
