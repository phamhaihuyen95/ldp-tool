// src/utils/parser.js

export const TYPE_ICONS = {
  hero: '🚀', banner: '🖼️', section: '📄', block: '🧱',
  row: '↔️', feature: '⭐', cta: '🎯', footer: '📌',
  header: '🔝', 'ladi-section': '📐', div: '📦', default: '📝'
}

export function parseHTMLToSections(html) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  const title = doc.querySelector('title')?.textContent || ''
  const sections = []
  const found = new Set()

  const selectors = [
    { sel: '[class*="ladi-section"]', type: 'ladi-section' },
    { sel: 'section', type: 'section' },
    { sel: '[class*="hero"]', type: 'hero' },
    { sel: '[class*="banner"]', type: 'banner' },
    { sel: '[class*="cta"]', type: 'cta' },
    { sel: '[class*="feature"]', type: 'feature' },
    { sel: '[class*="footer"]', type: 'footer' },
    { sel: '[class*="header"]', type: 'header' },
    { sel: '[class*="section"]', type: 'section' },
    { sel: '[class*="block"]', type: 'block' },
  ]

  for (const { sel, type } of selectors) {
    doc.querySelectorAll(sel).forEach(el => {
      if (found.has(el)) return
      if (el.children.length === 0 && el.textContent.trim().length < 5) return
      found.add(el)
      sections.push(extractSection(el, type, sections.length))
    })
  }

  // Fallback: body children
  if (sections.length === 0) {
    ;[...doc.body.children].forEach((el, i) => {
      if (el.textContent.trim().length < 5) return
      sections.push(extractSection(el, el.tagName.toLowerCase(), i))
    })
  }

  return { title, sections }
}

function extractSection(el, type, index) {
  const texts = [...el.querySelectorAll('h1,h2,h3,h4,p')]
    .map(t => ({ tag: t.tagName.toLowerCase(), text: t.textContent.trim() }))
    .filter(t => t.text.length > 2)

  const imgs = [...el.querySelectorAll('img')]
    .map(img => img.getAttribute('src') || img.src || '')
    .filter(Boolean)

  const btns = [...el.querySelectorAll('a,button,[class*="btn"],[class*="button"]')]
    .map(b => ({ text: b.textContent.trim(), href: b.getAttribute('href') || b.href || '#' }))
    .filter(b => b.text.length > 0 && b.text.length < 80)

  const videos = [...el.querySelectorAll('video,iframe[src*="youtube"],iframe[src*="vimeo"],iframe[src*="youtu.be"]')]
    .map(v => v.getAttribute('src') || v.src || '')
    .filter(Boolean)

  const name = texts[0]?.text?.substring(0, 40) || el.className?.split(' ')[0] || `Section ${index + 1}`

  return { id: `sec_${Date.now()}_${index}`, type, name, texts, imgs, btns, videos, outerHTML: el.outerHTML }
}

export function rebuildSectionHTML(section) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(section.outerHTML, 'text/html')
  const el = doc.body.firstElementChild
  if (!el) return section.outerHTML

  const textEls = [...el.querySelectorAll('h1,h2,h3,h4,p')].filter(t => t.textContent.trim().length > 2)
  section.texts.forEach((t, ti) => { if (textEls[ti]) textEls[ti].textContent = t.text })

  const btnEls = [...el.querySelectorAll('a,button,[class*="btn"],[class*="button"]')]
    .filter(b => b.textContent.trim().length > 0)
  section.btns.forEach((b, bi) => {
    if (btnEls[bi]) {
      btnEls[bi].textContent = b.text
      if (btnEls[bi].tagName === 'A') btnEls[bi].setAttribute('href', b.href)
    }
  })

  const imgEls = [...el.querySelectorAll('img')]
  section.imgs.forEach((url, ii) => { if (imgEls[ii] && url) imgEls[ii].setAttribute('src', url) })

  return el.outerHTML
}

export function buildFinalHTML(originalHTML, sections, theme) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(originalHTML || '<html><head></head><body></body></html>', 'text/html')

  // Inject theme override CSS
  const existingOverride = doc.getElementById('dino-theme-override')
  if (existingOverride) existingOverride.remove()

  const style = doc.createElement('style')
  style.id = 'dino-theme-override'
  style.textContent = `
    body { font-family: '${theme.font}', sans-serif !important; background: ${theme.bg} !important; }
    a[class*="btn"], button[class*="btn"], .btn, [class*="button"] {
      background-color: ${theme.primary} !important;
      border-color: ${theme.primary} !important;
    }
  `
  doc.head.appendChild(style)

  // Inject font
  const fontLink = doc.createElement('link')
  fontLink.rel = 'stylesheet'
  fontLink.href = `https://fonts.googleapis.com/css2?family=${theme.font.replace(/ /g, '+')}:wght@400;600;700;800&display=swap`
  doc.head.appendChild(fontLink)

  doc.body.innerHTML = sections.map(s => {
    const updated = rebuildSectionHTML(s)
    return updated
  }).join('\n')

  return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML
}
