// Runs in Chromium. A DOM node in a closed disclosure cannot satisfy the audit.
export function visibleCopy() {
  const parts = [],
    unmarked = []
  const visible = (node) => {
    const range = document.createRange()
    range.selectNodeContents(node)
    return (
      range.getBoundingClientRect().width > 0 &&
      getComputedStyle(node.parentElement).visibility === 'visible'
    )
  }
  for (const el of document.querySelectorAll('[data-copy]')) {
    if (visible(el)) parts.push([el.dataset.copy, el.textContent])
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const n = walker.currentNode
    if (
      !/\p{L}/u.test(n.data) ||
      n.parentElement.closest(
        'script,style,[data-copy],a[href^="https://axoloti.ru/"]',
      )
    )
      continue
    if (visible(n)) unmarked.push(n.data)
  }
  return {
    parts,
    unmarked,
    links: Array.from(
      document.links,
      (e) => e.dataset.source || e.getAttribute('href'),
    ),
    overflow: document.documentElement.scrollWidth > innerWidth,
  }
}
