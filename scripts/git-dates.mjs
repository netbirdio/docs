import { execFileSync, execSync } from 'child_process'
import { BRAND_NAME } from '../mdx/brand.mjs'

let _dateMapCache

// Respelling the brand in page text or metadata, or restyling a label as code,
// bold, italic, or quoted text, doesn't count as an update. Code blocks, inline
// code, and names the site shows as typed, such as file names, are compared as
// written.
const CODE_BLOCK = /(^\s*```[\s\S]*?^\s*```)/m
const LABEL_STYLES = [
  /\*\*([^*\n]+)\*\*/g,
  /(?<![\w*])\*(?!\s)([^*\n]+)(?<!\s)\*(?![\w*])/g,
  /"([^"\n]+)"/g,
  /(?<!\w)'([^'\n]+)'(?!\w)/g,
]
// Stands for the brand in prose and matches either spelling, so the name can
// move into inline code, but respelling it there is an update.
const PROSE_BRAND = 'Net\x01ird'
const BRAND = /(Net[Bb\x01]ird)/
function normalizeProse(text) {
  const code = []
  const prose = text
    .replace(/`([^`\n]+)`/g, (_, content) => `\0${code.push(content) - 1}\0`)
    .replace(BRAND_NAME, PROSE_BRAND)
  return LABEL_STYLES.reduce(
    (result, style) => result.replace(style, '$1'),
    prose
  ).replace(/\0(\d+)\0/g, (_, index) => code[index])
}
const normalize = (text) =>
  text
    .split(CODE_BLOCK)
    .map((part, i) => (i % 2 ? part : normalizeProse(part)))
    .join('')
    .split(BRAND)
function isCosmetic(before, after) {
  const a = normalize(before)
  const b = normalize(after)
  return (
    a.length === b.length &&
    a.every(
      (part, i) =>
        part === b[i] || (i % 2 && [part, b[i]].includes(PROSE_BRAND))
    )
  )
}

/** Read `<commit>:<path>` files in a single git process, null when missing. */
function readFiles(specs) {
  const out = execFileSync('git', ['cat-file', '--batch'], {
    input: specs.join('\n'),
    maxBuffer: 256 * 1024 * 1024,
  })
  let offset = 0
  return specs.map(() => {
    const start = out.indexOf('\n', offset) + 1
    const header = out.toString('utf8', offset, start).trim()
    offset = start
    if (header.endsWith(' missing')) return null
    offset += Number(header.split(' ').at(-1)) + 1
    return out.toString('utf8', start, offset - 1)
  })
}

/**
 * Date each MDX page by the last commit that changed more than spelling or
 * label styling.
 */
function skipCosmeticCommits(map, history) {
  let pages = [...history].filter(
    ([path, commits]) => path.endsWith('.mdx') && commits.length > 1
  )
  while (pages.length) {
    const files = readFiles(
      pages.flatMap(([path, [last, previous]]) => [
        `${last.hash}:${path}`,
        `${previous.hash}:${path}`,
      ])
    )
    pages = pages.filter(([path, commits], i) => {
      const [after, before] = files.slice(i * 2, i * 2 + 2)
      if (!after || !before || !isCosmetic(before, after)) return false
      commits.shift()
      map.set(path, commits[0].date)
      return commits.length > 1
    })
  }
}

/**
 * Build a map of repo-relative path -> last commit date (YYYY-MM-DD) for every
 * file in history, in a SINGLE git process, instead of one `git log` per file.
 * Memoised for the lifetime of the process.
 *
 * git log is reverse-chronological, so the first date seen for a path is its
 * most recent commit — the same value `git log -1 -- <path>` returns. MDX pages
 * then skip commits that only changed brand spelling or label styling, so a
 * bulk cleanup doesn't mark every page as updated. Paths are repo-relative with
 * forward slashes, matching path.relative(repoRoot, file).
 *
 * Note: `git log --name-only` lists no files for merge commits, so content
 * introduced by a conflict-resolving merge is attributed to its source
 * commits. That matches this repo's squash-merge workflow; revisit with
 * `--diff-merges=first-parent` if long-lived branches are ever merged.
 *
 * Returns an empty map — with a warning, since every page then renders without
 * an "Updated" date and the sitemap loses <lastmod> — when git is unavailable
 * or the checkout is shallow (e.g. actions/checkout without fetch-depth: 0,
 * where git log would attribute one identical, wrong date to every file).
 */
export function buildGitDateMap() {
  if (_dateMapCache) return _dateMapCache
  const map = new Map()
  try {
    const shallow = execSync('git rev-parse --is-shallow-repository', {
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'ignore'],
    }).trim()
    if (shallow === 'true') {
      console.warn(
        '[git-dates] shallow clone detected — emitting no per-page dates (fetch full history to enable them)'
      )
      _dateMapCache = map
      return map
    }
    // core.quotePath=false keeps non-ASCII paths unquoted so line parsing is safe.
    const out = execSync(
      'git -c core.quotePath=false log --format="%cI %H" --name-only',
      {
        encoding: 'utf-8',
        maxBuffer: 128 * 1024 * 1024,
        stdio: ['pipe', 'pipe', 'ignore'],
      }
    )
    const history = new Map()
    let commit = null
    for (const line of out.split('\n')) {
      if (line === '') continue
      if (/^\d{4}-\d{2}-\d{2}T/.test(line)) {
        commit = { date: line.slice(0, 10), hash: line.split(' ')[1] }
        continue
      }
      if (!commit) continue
      if (!history.has(line)) history.set(line, [])
      history.get(line).push(commit)
    }
    for (const [path, [last]] of history) map.set(path, last.date)
    skipCosmeticCommits(map, history)
  } catch (err) {
    console.warn(
      `[git-dates] could not fully read git history — per-page dates may be missing or too recent: ${err.message}`
    )
  }
  _dateMapCache = map
  return map
}
