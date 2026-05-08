// src/components/SectionEditor.jsx
import { TYPE_ICONS } from '../utils/parser'

export default function SectionEditor({ section, idx, onChange }) {
  if (!section) return (
    <div className="edit-area empty-edit">
      <div className="empty-icon">👈</div>
      <p>Chọn một section bên trái để chỉnh sửa nội dung</p>
    </div>
  )

  const set = (updated) => onChange(updated)
  const updateText = (ti, val) => {
    const texts = [...section.texts]
    texts[ti] = { ...texts[ti], text: val }
    set({ ...section, texts })
  }
  const updateBtn = (bi, field, val) => {
    const btns = [...section.btns]
    btns[bi] = { ...btns[bi], [field]: val }
    set({ ...section, btns })
  }
  const updateImg = (ii, val) => {
    const imgs = [...section.imgs]
    imgs[ii] = val
    set({ ...section, imgs })
  }
  const updateVideo = (vi, val) => {
    const videos = [...section.videos]
    videos[vi] = val
    set({ ...section, videos })
  }

  return (
    <div className="edit-area">
      <div className="edit-header">
        <span className="edit-type-icon">{TYPE_ICONS[section.type] || '📝'}</span>
        <span className="edit-type-label">{section.type.toUpperCase()}</span>
        <span className="edit-section-name">{section.name.substring(0, 35)}</span>
      </div>

      <div className="edit-fields">
        {/* Texts */}
        {section.texts.length > 0 && <>
          <div className="fields-group-label">📝 Văn bản</div>
          {section.texts.map((t, ti) => (
            <div className="field-group" key={ti}>
              <label className="field-label">{t.tag.toUpperCase()} #{ti + 1}</label>
              <input className="field-input" value={t.text} onChange={e => updateText(ti, e.target.value)} />
            </div>
          ))}
        </>}

        {/* Buttons */}
        {section.btns.length > 0 && <>
          <div className="fields-divider" />
          <div className="fields-group-label">🔘 Nút bấm / Link</div>
          {section.btns.map((b, bi) => (
            <div key={bi}>
              <div className="field-group">
                <label className="field-label">Text nút #{bi + 1}</label>
                <input className="field-input" value={b.text} onChange={e => updateBtn(bi, 'text', e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">Link href #{bi + 1}</label>
                <input className="field-input" type="url" value={b.href} onChange={e => updateBtn(bi, 'href', e.target.value)} placeholder="https://..." />
              </div>
            </div>
          ))}
        </>}

        {/* Images */}
        {section.imgs.length > 0 && <>
          <div className="fields-divider" />
          <div className="fields-group-label">🖼️ Hình ảnh</div>
          {section.imgs.map((img, ii) => (
            <div className="field-group" key={ii}>
              <label className="field-label">Image URL #{ii + 1}</label>
              <input className="field-input" type="url" value={img} onChange={e => updateImg(ii, e.target.value)} placeholder="https://..." />
              {img && <img src={img} alt="" className="img-preview" onError={e => e.target.style.display='none'} />}
            </div>
          ))}
        </>}

        {/* Videos */}
        {section.videos.length > 0 && <>
          <div className="fields-divider" />
          <div className="fields-group-label">🎬 Video</div>
          {section.videos.map((v, vi) => (
            <div className="field-group" key={vi}>
              <label className="field-label">Video/Embed URL #{vi + 1}</label>
              <input className="field-input" type="url" value={v} onChange={e => updateVideo(vi, e.target.value)} placeholder="https://youtube.com/..." />
            </div>
          ))}
        </>}

        {!section.texts.length && !section.btns.length && !section.imgs.length && !section.videos.length && (
          <div className="empty-edit-fields">Section này không có nội dung chỉnh sửa được trực tiếp.</div>
        )}
      </div>
    </div>
  )
}
