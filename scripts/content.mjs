import fs from 'node:fs'
import { parse, parseFragment } from 'parse5'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const root = 'input/scraped/'
const read = file => fs.readFileSync(root + file, 'utf8')
const hash = data => createHash('sha256').update(data).digest('hex')
const unique = values => [...new Set(values)]
const media = JSON.parse(read('media.json'))
for (const item of media) assert.equal(hash(fs.readFileSync(root+'media/'+item.file)), item.sha256)
const pages = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])
const raw = {}, map = []
function save(path, data) {
  const json = JSON.stringify(data, null, 2)+'\n'
  if (process.argv.includes('--check')) assert(fs.readFileSync(path,'utf8')===json, path)
  else fs.writeFileSync(path,json)
}

for (const url of pages) {
  const key = new URL(url).pathname.slice(1) || 'home'
  const html = read('html/'+(key==='home'?'home.html':key))
  const blocks = [], links = [], anchors = [], videos = [], meta = []
  function block(id, type) {
    const b = {id,type,parts:[],links:[],media:[],videos:[]}
    blocks.push(b)
    return b
  }
  const outside = block('document','document')
  function visit(n,b,element='',parent='') {
    const tag = n.nodeName
    if (['script','style','#comment'].includes(tag)) return
    if (tag==='#text') {
      b.parts.push({tag:parent,element,text:n.value})
      return
    }
    const a = Object.fromEntries((n.attrs||[]).map(x=>[x.name,x.value]))
    if (a['data-record-type']) b=block(a.id,a['data-record-type'])
    element=a['data-elem-id']||element
    if (tag==='meta') meta.push(a)
    for (const id of [a.id,tag==='a'&&a.name,a['data-tooltip-hook']]) if(id) anchors.push(id.startsWith('#')?id:'#'+id)
    const attrs = Object.fromEntries(Object.entries(a).filter(([k,v])=>
      /^(alt|title|placeholder|aria-label|data-success-message|data-success-url|href|data-tooltip-hook|data-field-name)$/.test(k)
      || (k==='value' && a.type!=='hidden') || /[а-яё]/i.test(v)))
    if (Object.keys(attrs).length || ['br','li','p','hr','s','strong','del'].includes(tag)) b.parts.push({tag,element,attrs})
    for (const l of [a.href,a.action,a['data-success-url'],a['data-mp4video']]) {
      if(l && tag!=='link') {links.push(l);b.links.push(l)}
    }
    if (a['data-success-message']) visit(parseFragment(a['data-success-message']),b,element,'success')
    const id=a['data-rutubeid']||a['data-videolazy-id']
    const video=id?'https://rutube.ru/video/'+id+'/':a['data-mp4video']
    if(video){videos.push(video); b.videos.push(video)}
    for (const v of Object.values(a)) if(v.includes('tildacdn')) {
      for(const m of media) if(v.includes(m.url)) b.media.push(m.file)
    }
    for (const child of n.childNodes||[]) visit(child,b,element,tag)
    if(n.content) visit(n.content,b,element,tag)
  }
  visit(parse(html),outside)
  for(const b of blocks) {
    b.media=unique(b.media)
    b.videos=unique(b.videos)
  }
  const urls = unique([...html.matchAll(/https?:\/\/[^\s"'<>\\()]+/g)].map(m=>m[0].replaceAll('&amp;','&')))
  const targets=unique([...links,...videos])
  const internal=targets.filter(l=>new URL(l,url).hostname==='f-p.su')
  for(const l of internal) assert(pages.includes('https://f-p.su'+new URL(l,url).pathname),l)
  map.push({url,anchors:unique(anchors),links:targets,internal,external:targets.filter(l=>!internal.includes(l)),
    payments:targets.filter(l=>l.startsWith('#order:')),videos:unique(videos),urls})
  raw[key]={url,sha256:hash(html),meta,blocks}
  save('src/data/'+key+'.json',raw[key])
}
save(root+'sitemap.json',{pages:map,unavailable:unique(map.flatMap(p=>p.videos)).filter(v=>v.includes('dropbox'))})
save(root+'raw-content.json',raw)
save('src/data/media.json',media)
console.log(map.length,'pages,',Object.values(raw).reduce((s,p)=>s+p.blocks.length-1,0),'records,',media.length,'assets')
