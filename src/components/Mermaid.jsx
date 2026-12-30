import { useEffect, useId, useRef, useState } from 'react'

import { DiagramFrame } from '@/components/diagrams/DiagramFrame'
import styles from './Mermaid.module.css'

let mermaidPromise

function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((m) => m.default)
  }
  return mermaidPromise
}

function diagramConfig() {
  const theme = getComputedStyle(document.documentElement)
  const color = (token) => theme.getPropertyValue(token).trim()
  // Monochrome, like the image diagrams: mono labels, neutral boxes and
  // quiet connectors. Mermaid measures labels in this font, so the CSS in
  // Mermaid.module.css must use the same family.
  const mono = color('--mono')
  const dark = theme.colorScheme === 'dark'
  // The canvas color that DiagramFrame.module.css sets for each theme.
  const ground = color(dark ? '--raised' : '--ground')
  return {
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: mono,
    themeVariables: {
      darkMode: dark,
      fontFamily: mono,
      background: ground,
      primaryColor: ground,
      primaryTextColor: color('--ink'),
      primaryBorderColor: color('--quiet'),
      secondaryColor: ground,
      tertiaryColor: ground,
      lineColor: color('--quiet'),
      textColor: color('--ink'),
      clusterBkg: ground,
      clusterBorder: color('--rule-strong'),
      edgeLabelBackground: ground,
      noteBkgColor: ground,
      noteTextColor: color('--ink'),
      noteBorderColor: color('--quiet'),
    },
    // Mermaid measures temporary boxes immediately. Even a very short
    // transition can leave those boxes at their initial size.
    themeCSS: `
      * { transition: none !important; }
      .nodeLabel { font-size: 15px; }
      .cluster-label .nodeLabel { font-size: 13px; font-weight: 500; }
      .cluster-label .nodeLabel p { padding-inline: 9px; }
      .edgeLabel { font-size: 13px; }
    `,
    flowchart: {
      padding: 17,
      nodeSpacing: 12,
      rankSpacing: 30,
      wrappingWidth: 190,
      subGraphTitleMargin: { top: 13, bottom: 5 },
    },
    sequence: {
      width: 160,
      height: 44,
      actorMargin: 90,
      wrapPadding: 16,
      diagramMarginX: 12,
      wrap: true,
      actorFontFamily: mono,
      messageFontFamily: mono,
      noteFontFamily: mono,
      messageFontSize: 13,
      noteFontSize: 13,
    },
  }
}

function prepareDiagram(svg, id) {
  const template = document.createElement('template')
  template.innerHTML = svg
  const drawing = template.content.querySelector('svg')

  // Mermaid emits high-priority paint for style and classDef directives.
  // Let the theme override those colors without changing the graph geometry.
  const normalPriority = (css) =>
    css.replace(
      /((?:fill|stroke|stroke-width|color|background-color)\s*:[^;{}]*?)\s*!important/gi,
      '$1'
    )
  for (const style of drawing.querySelectorAll('style')) {
    style.textContent = normalPriority(style.textContent)
  }
  for (const element of drawing.querySelectorAll('[style*="!important"]')) {
    element.setAttribute('style', normalPriority(element.getAttribute('style')))
  }

  // Use the open arrowheads from Diagram. Flowchart paths end a few units
  // short of their node, whereas sequence messages reach the lifeline.
  for (const marker of drawing.querySelectorAll(
    'marker:is([id*="-pointEnd"], [id*="-pointStart"], [id$="-arrowhead"])'
  )) {
    marker.setAttribute('viewBox', '0 0 10 10')
    marker.setAttribute('markerWidth', '11')
    marker.setAttribute('markerHeight', '11')
    marker.setAttribute('orient', 'auto-start-reverse')
    marker.setAttribute('refX', marker.id.endsWith('-arrowhead') ? '8' : '5')
    marker.setAttribute('refY', '5')
    const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    arrow.setAttribute('d', 'M2 1 8 5 2 9')
    marker.replaceChildren(arrow)
  }
  return { id, svg: drawing.outerHTML, width: drawing.viewBox.baseVal.width }
}

// Inset only the flowchart outlines, leaving labels, routed paths and
// sequence lifelines intact. Keep the gap consistent in the expanded view.
function spaceConnectors(container) {
  const svg = container?.querySelector('svg.flowchart')
  if (!svg) return

  const shapes = svg.querySelectorAll(
    '.node > .label-container, .cluster > rect'
  )
  const observer = new ResizeObserver(([{ contentRect }]) => {
    if (!contentRect.width) return
    const gap = (7 * svg.viewBox.baseVal.width) / contentRect.width
    for (const shape of shapes) {
      const { width, height } = shape.getBBox()
      if (width <= 2 * gap || height <= 2 * gap) continue
      // The database shape uses half the horizontal padding of a box.
      const scaleX = shape.matches('path.outer-path')
        ? 1
        : 1 - (2 * gap) / width
      shape.style.scale = `${scaleX} ${1 - (2 * gap) / height}`
    }
  })
  observer.observe(svg)
  return () => observer.disconnect()
}

export function Mermaid({ chart, alt }) {
  const title =
    alt ||
    (/^\s*sequenceDiagram/.test(chart) ? 'Sequence diagram' : 'Flowchart')
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '')
  const renderCount = useRef(0)
  const [diagram, setDiagram] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    const phone = window.matchMedia('(max-width: 699px)')
    let lastLayout = null

    async function render() {
      const dark = document.documentElement.classList.contains('dark')
      const layout = `${dark}-${phone.matches}`
      if (lastLayout === layout) return
      lastLayout = layout
      const run = ++renderCount.current
      const current = () => !cancelled && run === renderCount.current

      try {
        const [mermaid] = await Promise.all([
          loadMermaid(),
          document.fonts.ready,
        ])
        if (!current()) return
        mermaid.initialize(diagramConfig())
        const id = `mermaid-${reactId}-${run}`
        const { svg } = await mermaid.render(id, chart)
        if (!current()) return
        let result = prepareDiagram(svg, id)
        // Try a top-down layout if the original would make labels too small.
        // Keep the chart's direction when that already fits the column.
        const horizontal = /^(\s*(?:flowchart|graph)\s+)LR\b/
        if (
          horizontal.test(chart) &&
          result.width > (phone.matches ? 400 : 930)
        ) {
          const vertical = chart.replace(horizontal, '$1TB')
          const verticalId = `${id}-vertical`
          const tall = await mermaid.render(verticalId, vertical)
          if (!current()) return
          const candidate = prepareDiagram(tall.svg, verticalId)
          if (candidate.width < result.width) result = candidate
        }
        setError(null)
        setDiagram(result)
      } catch (e) {
        if (current()) setError(e?.message || String(e))
      }
    }

    render()
    phone.addEventListener('change', render)
    const observer = new MutationObserver(render)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    return () => {
      cancelled = true
      phone.removeEventListener('change', render)
      observer.disconnect()
    }
  }, [chart, reactId])

  if (error) {
    return (
      <pre className="my-6 overflow-x-auto border border-[var(--rule-strong)] bg-[var(--ground)] p-4 text-xs">
        {`Mermaid render error: ${error}\n\n${chart}`}
      </pre>
    )
  }
  if (!diagram) return <div className="not-prose my-6" aria-hidden="true" />

  return (
    <DiagramFrame title={title} width={Math.ceil(diagram.width) + 32}>
      {(expanded) => (
        <span
          key={diagram.id}
          ref={spaceConnectors}
          className={styles.drawing}
          data-expanded={expanded}
          style={{ '--diagram-width': `${diagram.width}px` }}
          dangerouslySetInnerHTML={{
            // Keep marker IDs unique when the viewer and the article coexist.
            __html: expanded
              ? diagram.svg.replaceAll(diagram.id, `${diagram.id}-expanded`)
              : diagram.svg,
          }}
        />
      )}
    </DiagramFrame>
  )
}
