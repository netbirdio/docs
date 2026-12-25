export function ModeToggle() {
  function toggleMode() {
    const isDark = document.documentElement.classList.toggle('dark')
    try {
      localStorage.setItem('isDarkMode', String(isDark))
    } catch {
      // Keep the control usable even when the browser blocks storage.
    }
  }

  return (
    <button type="button" className="icon-button" onClick={toggleMode}>
      <span className="sr-only dark:hidden">Use dark theme</span>
      <span className="sr-only hidden dark:block">Use light theme</span>
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <g className="hidden dark:block">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.4 2.4m11.2 11.2L20 20M4 20l2.4-2.4M17.6 6.4 20 4" />
        </g>
        <path
          className="dark:hidden"
          d="M20.8 14.3A9 9 0 0 1 9.7 3.2 9 9 0 1 0 20.8 14.3Z"
        />
      </svg>
    </button>
  )
}
