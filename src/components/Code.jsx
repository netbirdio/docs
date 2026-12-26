import {
  Children,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Tab } from '@headlessui/react'
import clsx from 'clsx'
import { create } from 'zustand'

import { useCopy } from '@/hooks/useCopy'
import { Tag } from '@/components/Tag'
import { Mermaid } from '@/components/Mermaid'
import { TextDiagram } from '@/components/diagrams/TextDiagram'

const languageNames = {
  js: 'JavaScript',
  ts: 'TypeScript',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  php: 'PHP',
  python: 'Python',
  ruby: 'Ruby',
  go: 'Go',
  java: 'Java',
}

function getPanelTitle({ title, language }) {
  return title ?? languageNames[language] ?? language ?? 'Code'
}

function CopyButton({ code }) {
  const [result, copy] = useCopy()

  return (
    <button
      type="button"
      className="code-copy"
      onClick={() => copy(code)}
      aria-live="polite"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 20 20"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
        aria-hidden="true"
      >
        {result === 'Copied' ? (
          <path d="m3 10 5 5 9-10" />
        ) : (
          <path d="M7 7h10v10H7ZM3 13V3h10" />
        )}
      </svg>
      {result || 'Copy'}
    </button>
  )
}

function CodeGroupHeader({
  title,
  selected,
  children,
  languages,
  tag,
  label,
  code,
  language,
}) {
  const hasTabs = languages.length > 1
  const child = Children.toArray(children)[selected].props
  const method = child.tag ?? tag
  const endpoint = child.label ?? label
  const heading =
    title ??
    (!hasTabs &&
      !endpoint &&
      (child.title ?? language ?? child.language ?? 'Code'))
  const literal = !hasTabs && (title || child.title)
  const tabs = hasTabs && (
    <Tab.List className="code-tabs">
      {languages.map((name, index) => (
        <Tab
          key={name}
          className={index === selected ? 'is-current' : undefined}
        >
          {name}
        </Tab>
      ))}
    </Tab.List>
  )

  return (
    <>
      <div className="code-header">
        {heading && (
          <span className={clsx('code-title', literal && 'code-literal')}>
            {heading}
          </span>
        )}
        {method && <Tag variant="small">{method}</Tag>}
        {endpoint && <span className="code-literal">{endpoint}</span>}
        {!heading && !endpoint && tabs}
        <CopyButton key={selected} code={child.code ?? code} />
      </div>
      {(heading || endpoint) && tabs}
    </>
  )
}

function CodeGroupPanels({ children }) {
  if (Children.count(children) > 1) {
    return (
      <Tab.Panels>
        {Children.map(children, (child) => (
          <Tab.Panel>
            <pre>{child}</pre>
          </Tab.Panel>
        ))}
      </Tab.Panels>
    )
  }

  return <pre>{children}</pre>
}

function usePreventLayoutShift() {
  let positionRef = useRef()
  let rafRef = useRef()

  useEffect(() => {
    return () => {
      window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return {
    positionRef,
    preventLayoutShift(callback) {
      let initialTop = positionRef.current.getBoundingClientRect().top

      callback()

      rafRef.current = window.requestAnimationFrame(() => {
        let newTop = positionRef.current.getBoundingClientRect().top
        window.scrollBy(0, newTop - initialTop)
      })
    },
  }
}

const usePreferredLanguageStore = create((set) => ({
  preferredLanguages: [],
  addPreferredLanguage: (language) =>
    set((state) => ({
      preferredLanguages: [
        ...state.preferredLanguages.filter(
          (preferredLanguage) => preferredLanguage !== language
        ),
        language,
      ],
    })),
}))

function useTabGroupProps(availableLanguages) {
  let { preferredLanguages, addPreferredLanguage } = usePreferredLanguageStore()
  let [selectedIndex, setSelectedIndex] = useState(0)
  let activeLanguage = [...availableLanguages].sort(
    (a, z) => preferredLanguages.indexOf(z) - preferredLanguages.indexOf(a)
  )[0]
  let languageIndex = availableLanguages.indexOf(activeLanguage)
  let newSelectedIndex = languageIndex === -1 ? selectedIndex : languageIndex
  if (newSelectedIndex !== selectedIndex) {
    setSelectedIndex(newSelectedIndex)
  }

  let { positionRef, preventLayoutShift } = usePreventLayoutShift()

  return {
    as: 'div',
    ref: positionRef,
    selectedIndex,
    onChange: (newSelectedIndex) => {
      preventLayoutShift(() =>
        addPreferredLanguage(availableLanguages[newSelectedIndex])
      )
    },
  }
}

const CodeGroupContext = createContext(false)

export function CodeGroup({ children, title, ...props }) {
  let languages = Children.map(children, (child) => getPanelTitle(child.props))
  let tabGroupProps = useTabGroupProps(languages)
  let hasTabs = languages.length > 1
  let Container = hasTabs ? Tab.Group : 'div'
  let containerProps = hasTabs ? tabGroupProps : {}

  return (
    <CodeGroupContext.Provider value={true}>
      <Container {...containerProps} className="not-prose code-group">
        <CodeGroupHeader
          title={title}
          languages={languages}
          selected={tabGroupProps.selectedIndex}
          {...props}
        >
          {children}
        </CodeGroupHeader>
        <CodeGroupPanels>{children}</CodeGroupPanels>
      </Container>
    </CodeGroupContext.Provider>
  )
}

export function Code({ children, ...props }) {
  let isGrouped = useContext(CodeGroupContext)

  if (isGrouped && props.className?.startsWith('language-')) {
    return <code {...props} dangerouslySetInnerHTML={{ __html: children }} />
  }

  return <code {...props}>{children}</code>
}

export function Pre({ children, ...props }) {
  let isGrouped = useContext(CodeGroupContext)

  if (props.diagram) {
    return (
      <TextDiagram title={props.diagram} code={props.code}>
        <CopyButton code={props.code} />
      </TextDiagram>
    )
  }

  if (props.language === 'mermaid') {
    return <Mermaid chart={props.code} />
  }

  if (isGrouped) {
    return children
  }

  return <CodeGroup {...props}>{children}</CodeGroup>
}
