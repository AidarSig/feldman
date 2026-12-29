import files from './media.json' with { type: 'json' }

export interface Part {
  readonly tag: string
  readonly element: string
  readonly text?: string
  readonly attrs?: Readonly<Record<string, string | undefined>>
}
export interface Block {
  readonly id: string
  readonly type: string
  readonly parts: readonly Part[]
  readonly links: readonly string[]
  readonly media: readonly string[]
  readonly videos: readonly string[]
}
export interface Page {
  readonly url: string
  readonly sha256: string
  readonly meta: readonly Readonly<Record<string, string | undefined>>[]
  readonly blocks: readonly Block[]
}
export interface Asset {
  readonly file: string
  readonly url: string
  readonly kind: string
  readonly width: number
  readonly height: number
  readonly sha256: string
}
export const media: readonly Asset[] = files
export const pages = {
  '/': () => import('./home.json', { with: { type: 'json' } }).then(m => m.default),
  '/corporate_clients': () => import('./corporate_clients.json', { with: { type: 'json' } }).then(m => m.default),
  '/page114859546.html': () => import('./page114859546.html.json', { with: { type: 'json' } }).then(m => m.default),
  '/courses': () => import('./courses.json', { with: { type: 'json' } }).then(m => m.default),
  '/podrobnee': () => import('./podrobnee.json', { with: { type: 'json' } }).then(m => m.default),
  '/cours_e': () => import('./cours_e.json', { with: { type: 'json' } }).then(m => m.default),
  '/spasibo': () => import('./spasibo.json', { with: { type: 'json' } }).then(m => m.default),
  '/old': () => import('./old.json', { with: { type: 'json' } }).then(m => m.default),
  '/page115505986.html': () => import('./page115505986.html.json', { with: { type: 'json' } }).then(m => m.default),
  '/page58751395.html': () => import('./page58751395.html.json', { with: { type: 'json' } }).then(m => m.default),
  '/page58758929.html': () => import('./page58758929.html.json', { with: { type: 'json' } }).then(m => m.default),
  '/privacy': () => import('./privacy.json', { with: { type: 'json' } }).then(m => m.default),
  '/agreement': () => import('./agreement.json', { with: { type: 'json' } }).then(m => m.default),
  '/terms': () => import('./terms.json', { with: { type: 'json' } }).then(m => m.default),
} as const satisfies Record<string, () => Promise<Page>>
export type Route = keyof typeof pages
export function loadPage(route: Route): Promise<Page> {
  return pages[route]()
}
