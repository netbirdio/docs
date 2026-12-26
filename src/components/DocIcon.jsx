// Small outline controls shared by the header, page navigation and dialogs.
const paths = {
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  external: 'M5 19 19 5M6 5h13v13',
  up: 'M12 21V3m-7 7 7-7 7 7',
  back: 'M21 12H3m7-7-7 7 7 7',
  menu: 'M3 5h18M3 12h18M3 19h18',
  close: 'M5 5l14 14M5 19 19 5',
  play: 'M7 4v16l13-8Z',
  link: 'M10 14l4-4m-6 2-3 3a4.24 4.24 0 0 0 6 6l4-4m1-5 3-3a4.24 4.24 0 0 0-6-6L9 7',
  pencil: 'm4 15 12-12 5 5L9 20l-6 1Zm9-9 5 5',
  history: 'M3 4v6h6M3 10a9 9 0 1 1 1.6 7M12 7v6l4 2',
  contents: 'M3 5h3m3 0h12M3 12h3m3 0h12M3 19h3m3 0h12',
  chevron: 'm9 5 7 7-7 7',
  down: 'm5 9 7 7 7-7',
  check: 'm4 12 5 5L20 6',
}

export function DocIcon({ name, size = 18, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  )
}
