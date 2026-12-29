import { loadPage, type Block } from './site'

// Zero-based Tilda record order, excluding document metadata.
const sections = {
  cover: [0], method: [1,45], intensive: [2], consultations: [3,4,5,6],
  packages: [7], diagnostics: [8], topics: [9,10,11,46,47,48,49],
  express: [12], about: [13,14,50], video: [15,16,17], experience: [18],
  education: [19,20], profile: [21,22], course: [23,24], program: [25,51],
  reviews: [26,27,28,29,30,31,32,33,34,35], press: [36,37], clients: [38],
  navigation: [39,40,41,42,43,44,53], forms: [52,54,55,56,57,58,59,60,61,62,63],
  payment: [64], cookies: [65],
} as const
export type Section = keyof typeof sections
export async function getSection(key: Section): Promise<readonly Block[]> {
  const { blocks } = await loadPage('/')
  return sections[key].map(index => blocks[index + 1])
}
