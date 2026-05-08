// src/pages/Editor.jsx
import { useState, useEffect, useRef } from 'react'
import { crawlURL, saveProject, loadProject, downloadHTML } from '../utils/api'
import { parseHTMLToSections, buildFinalHTML, rebuildSectionHTML, TYPE_ICONS } from '../utils/parser'
import ThemePanel from '../components/ThemePanel'
import SectionList from '../components/SectionList'
import SectionEditor from '../components/SectionEditor'

const DEFAULT_THEME = { font: 'Be Vietnam Pro', primary: '#ff5c35', bg: '#ffffff', cta: 'Đăng ký ngay →', formlink: '' }
const SAMPLE_ID = '__sample__'

export default function Editor({ token, project, onBack }) {
  const [step, setStep] = useState(project ? 2 : 1) // 1=import, 2=edit, 3=export
  const [url, setUrl] = useState('')
  const [htmlPaste, setHtmlPaste] = useState('')
  const [crawling, setCrawling] = useState(false)
  const [crawlMsg, setCrawlMsg] = useState('')
  const [sections, setSections] = useState([])
  const [theme, setTheme] = useState(DEFAULT_THEME)
  const [originalHTML, setOriginalHTML] = useState('')
  const [pageTitle, setPageTitle] = useState('')
  const [selectedIdx, setSelectedIdx] = useState(-1)
  const [saving, setSaving] = useState(false)
  const [projectName, setProjectName] = useState(project?.name || '')
  const [showNameModal, setShowNameModal] = useState(false)
  const previewRef = useRef(null)

  // Load existing project
  useEffect(() => {
    if (project?.id && project.id !== SAMPLE_ID) {
      loadProject(project.id, token).then(data => {
        setSections(data.sections || [])
        setTheme(data.theme || DEFAULT_THEME)
        setOriginalHTML(data.originalHTML || '')
        setPageTitle(data.name)
        setProjectName(data.name)
        setStep(2)
      }).catch(e => alert('Lỗi load project: ' + e.message))
    }
  }, [project])

  // ── IMPORT ──
  async function handleCrawl() {
    if (!url.trim()) return
    setCrawling(true); setCrawlMsg('Đang fetch HTML từ server...')
    try {
      const { html } = await crawlURL(url.trim(), token)
      processHTML(html)
    } catch (e) {
      setCrawlMsg('❌ ' + e.message + ' — Hãy thử paste HTML thủ công.')
    } finally { setCrawling(false) }
  }

  function handlePaste() {
    if (!htmlPaste.trim()) return alert('Paste HTML vào trước!')
    processHTML(htmlPaste)
  }

  function processHTML(html) {
    const { title, sections: parsed } = parseHTMLToSections(html)
    setOriginalHTML(html)
    setSections(parsed)
    setPageTitle(title || url || 'Landing Page')
    setProjectName(title || 'New Project')
    setCrawlMsg(`✅ Parse xong! ${parsed.length} sections tìm thấy.`)
    setStep(2)
  }

  function loadSample() {
    const sample = getSampleHTML()
    setHtmlPaste(sample)
    processHTML(sample)
  }

  // ── SECTION UPDATES ──
  function updateSection(idx, updatedSection) {
    const updated = [...sections]
    updated[idx] = { ...updatedSection, outerHTML: rebuildSectionHTML(updatedSection) }
    setSections(updated)
  }

  function moveSection(idx, dir) {
    const arr = [...sections]
    const swap = idx + dir
    if (swap < 0 || swap >= arr.length) return
    ;[arr[idx], arr[swap]] = [arr[swap], arr[idx]]
    setSections(arr)
    setSelectedIdx(swap)
  }

  function deleteSection(idx) {
    if (!confirm('Xóa section này?')) return
    setSections(s => s.filter((_, i) => i !== idx))
    setSelectedIdx(-1)
  }

  // ── PREVIEW ──
  function updatePreview() {
    if (!previewRef.current) return
    const html = buildFinalHTML(originalHTML, sections, theme)
    previewRef.current.srcdoc = html
  }

  // ── SAVE ──
  async function handleSave() {
    if (!projectName) { setShowNameModal(true); return }
    setSaving(true)
    try {
      const id = project?.id || `proj_${Date.now()}`
      await saveProject({ id, name: projectName, sections, theme, originalHTML }, token)
      alert('✅ Đã lưu project!')
    } catch (e) { alert('Lỗi lưu: ' + e.message) }
    finally { setSaving(false) }
  }

  // ── EXPORT ──
  function handleExport() {
    const html = buildFinalHTML(originalHTML, sections, theme)
    downloadHTML(html, `${projectName || 'landing-page'}.html`)
  }

  async function copyHTML() {
    const html = buildFinalHTML(originalHTML, sections, theme)
    await navigator.clipboard.writeText(html)
    alert('✅ Đã copy HTML!')
  }

  return (
    <div className="editor">
      {/* Name Modal */}
      {showNameModal && (
        <div className="modal-overlay" onClick={() => setShowNameModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Đặt tên project</h3>
            <input className="field-input" value={projectName} onChange={e => setProjectName(e.target.value)}
              placeholder="VD: BKE - Dạy con nhẫn tính" autoFocus />
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowNameModal(false)}>Hủy</button>
              <button className="btn btn-primary" onClick={() => { setShowNameModal(false); handleSave() }}>Lưu</button>
            </div>
          </div>
        </div>
      )}

      {/* Steps */}
      <div className="editor-steps">
        {[['1','📡 Import'],['2','✏️ Editor'],['3','📦 Export']].map(([n, label]) => (
          <div key={n} className={`estep ${step===+n?'active':step>+n?'done':''}`}
            onClick={() => step >= +n && setStep(+n)}>
            <div className="estep-num">{step > +n ? '✓' : n}</div>
            <span>{label}</span>
          </div>
        ))}
        <div className="estep-actions">
          <button className="btn btn-ghost btn-sm" onClick={onBack}>← Dashboard</button>
          {step === 2 && <>
            <button className="btn btn-ghost btn-sm" onClick={updatePreview}>👁 Preview</button>
            <button className="btn btn-save btn-sm" onClick={handleSave} disabled={saving}>
              {saving ? '...' : '💾 Save'}
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setStep(3)}>Export →</button>
          </>}
        </div>
      </div>

      {/* STEP 1: IMPORT */}
      {step === 1 && (
        <div className="import-panel">
          <div className="import-card">
            <h2>📡 Import Landing Page</h2>
            <p className="muted">Nhập URL để crawl tự động, hoặc paste HTML source vào bên dưới</p>

            <div className="url-row">
              <input className="field-input" value={url} onChange={e => setUrl(e.target.value)}
                placeholder="https://ldp.vn/ten-landing-page"
                onKeyDown={e => e.key === 'Enter' && handleCrawl()} />
              <button className="btn btn-primary" onClick={handleCrawl} disabled={crawling}>
                {crawling ? '⏳ ...' : '🚀 Crawl'}
              </button>
            </div>
            {crawlMsg && <p className={`crawl-msg ${crawlMsg.startsWith('❌')?'error':'success'}`}>{crawlMsg}</p>}

            <div className="divider"><span>hoặc</span></div>

            <label className="field-label">📋 Paste HTML source (F12 → Elements → Copy outerHTML)</label>
            <textarea className="html-textarea" value={htmlPaste}
              onChange={e => setHtmlPaste(e.target.value)}
              placeholder="Paste toàn bộ HTML source vào đây..." />
            <div className="import-actions">
              <button className="btn btn-primary" onClick={handlePaste}>⚡ Parse HTML</button>
              <button className="btn btn-ghost" onClick={loadSample}>📄 Load Demo</button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: EDITOR */}
      {step === 2 && (
        <div className="editor-layout">
          {/* Left sidebar */}
          <div className="editor-sidebar">
            <div className="sidebar-title">
              <span>🎨 Theme</span>
            </div>
            <ThemePanel theme={theme} onChange={setTheme} />

            <div className="sidebar-title" style={{marginTop:16}}>
              <span>📐 Sections ({sections.length})</span>
            </div>
            <SectionList
              sections={sections}
              selectedIdx={selectedIdx}
              onSelect={setSelectedIdx}
              onMove={moveSection}
              onDelete={deleteSection}
            />
          </div>

          {/* Main edit area */}
          <div className="editor-main">
            <SectionEditor
              section={sections[selectedIdx]}
              idx={selectedIdx}
              onChange={(updated) => updateSection(selectedIdx, updated)}
            />

            <div className="preview-section">
              <div className="preview-header">
                <span className="preview-label">👁 Preview</span>
                <button className="btn btn-ghost btn-sm" onClick={updatePreview}>Refresh</button>
              </div>
              <div className="preview-wrap">
                <iframe ref={previewRef} className="preview-iframe" title="preview" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: EXPORT */}
      {step === 3 && (
        <div className="export-panel">
          <h2>📦 Export & Deploy</h2>
          <p className="muted" style={{marginBottom:32}}>Project: <strong>{projectName}</strong> · {sections.length} sections</p>

          <div className="export-grid">
            <div className="export-card">
              <div className="export-icon">📁</div>
              <span className="tag tag-green">RECOMMENDED</span>
              <h3>Download HTML</h3>
              <p>File <code>index.html</code> hoàn chỉnh. Upload lên VPS, cPanel, hay hosting bất kỳ.</p>
              <button className="btn btn-green" onClick={handleExport}>⬇️ Download index.html</button>
            </div>

            <div className="export-card">
              <div className="export-icon">📋</div>
              <span className="tag tag-blue">COPY</span>
              <h3>Copy HTML</h3>
              <p>Copy toàn bộ source vào clipboard. Paste vào editor trên server hoặc share dev.</p>
              <button className="btn btn-primary" onClick={copyHTML}>📋 Copy to Clipboard</button>
            </div>

            <div className="export-card">
              <div className="export-icon">🌐</div>
              <span className="tag tag-blue">FREE HOST</span>
              <h3>Netlify Drop</h3>
              <p>Download file xong → kéo thả vào Netlify Drop. HTTPS free, subdomain tức thì.</p>
              <button className="btn btn-ghost" onClick={() => window.open('https://app.netlify.com/drop','_blank')}>
                Mở Netlify Drop →
              </button>
            </div>

            <div className="export-card">
              <div className="export-icon">⚙️</div>
              <span className="tag tag-blue">VPS</span>
              <h3>Deploy VPS</h3>
              <p>Upload qua FTP/SFTP vào <code>/var/www/html/</code>. Trỏ domain → IP là xong.</p>
              <button className="btn btn-ghost" onClick={() => alert(VPS_GUIDE)}>Xem hướng dẫn</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const VPS_GUIDE = `Deploy lên VPS — Nginx:

1. Upload file:
   scp index.html user@YOUR_IP:/var/www/html/

2. Nginx config:
   server {
     listen 80;
     server_name yourdomain.com;
     root /var/www/html;
     index index.html;
   }

3. Enable & reload:
   sudo nginx -t
   sudo systemctl reload nginx

4. SSL free:
   sudo certbot --nginx -d yourdomain.com`

function getSampleHTML() {
  return `<!DOCTYPE html><html><head><title>Khóa học Dạy Con Nhẫn Tính | BKE Academy</title>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Be Vietnam Pro', sans-serif; }
.hero { background: linear-gradient(135deg, #1a1a2e, #16213e); color: #fff; padding: 80px 40px; text-align: center; }
.hero h1 { font-size: 48px; font-weight: 800; color: #ffd700; margin-bottom: 16px; }
.hero p { font-size: 18px; opacity: .85; max-width: 600px; margin: 0 auto 32px; }
.hero .btn { background: #ff5c35; color: #fff; padding: 16px 40px; border-radius: 50px; font-size: 18px; font-weight: 700; text-decoration: none; display: inline-block; }
.section { padding: 60px 40px; max-width: 900px; margin: 0 auto; }
.section h2 { font-size: 32px; font-weight: 800; color: #1a1a2e; margin-bottom: 20px; }
.section p { font-size: 16px; line-height: 1.8; color: #555; }
.features { background: #f8f9fa; padding: 60px 40px; }
.features h2 { text-align: center; font-size: 32px; font-weight: 800; margin-bottom: 40px; }
.feat-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; max-width: 900px; margin: 0 auto; }
.feat-item { background: #fff; padding: 24px; border-radius: 12px; text-align: center; box-shadow: 0 2px 12px rgba(0,0,0,.06); }
.feat-item h3 { font-size: 18px; font-weight: 700; margin: 12px 0 8px; }
.feat-item p { font-size: 14px; color: #777; }
.cta-section { background: #ff5c35; color: #fff; padding: 80px 40px; text-align: center; }
.cta-section h2 { font-size: 36px; font-weight: 800; margin-bottom: 12px; }
.cta-section p { font-size: 16px; opacity: .9; margin-bottom: 32px; }
.cta-section .btn { background: #fff; color: #ff5c35; padding: 16px 40px; border-radius: 50px; font-size: 18px; font-weight: 700; text-decoration: none; display: inline-block; }
footer { background: #1a1a2e; color: #fff; padding: 40px; text-align: center; font-size: 14px; opacity: .7; }
</style></head><body>
<section class="hero"><h1>Dạy Con Nhẫn Tính</h1><p>Khóa học giúp cha mẹ hiểu con và xây dựng mối quan hệ bền vững</p><a href="#form" class="btn">Đăng ký ngay →</a></section>
<section class="section"><h2>Có phải mỗi ngày, cha mẹ đều nặng trĩu khi nghĩ về con?</h2><p>Con không nghe lời, hay cáu gắt, không tập trung học... Khóa học này giúp bạn tìm ra nguyên nhân gốc rễ và giải pháp thực tiễn.</p></section>
<section class="features"><h2>Bạn sẽ học được gì?</h2><div class="feat-grid"><div class="feat-item"><div style="font-size:40px">🧠</div><h3>Hiểu tâm lý trẻ</h3><p>Nắm bắt giai đoạn phát triển và nhu cầu thực sự của con</p></div><div class="feat-item"><div style="font-size:40px">💬</div><h3>Giao tiếp hiệu quả</h3><p>Kỹ thuật nói chuyện để con lắng nghe và chia sẻ</p></div><div class="feat-item"><div style="font-size:40px">🎯</div><h3>Kỷ luật tích cực</h3><p>Xây dựng nề nếp không cần la hét hay trừng phạt</p></div></div></section>
<section class="cta-section"><h2>Sẵn sàng thay đổi?</h2><p>Chỉ cần 21 ngày, bạn sẽ thấy sự khác biệt rõ rệt</p><a href="#form" class="btn">Đăng ký học ngay</a></section>
<footer>© 2025 BKE Academy — Thầy Trần Việt Quân | Hotline: 0909 xxx xxx</footer>
</body></html>`
}
