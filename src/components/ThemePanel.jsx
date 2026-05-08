// src/components/ThemePanel.jsx
export default function ThemePanel({ theme, onChange }) {
  const set = (key, val) => onChange({ ...theme, [key]: val })

  return (
    <div className="theme-panel">
      <div className="field-group">
        <label className="field-label">🏷️ Tên thương hiệu</label>
        <input className="field-input" value={theme.brand||''} onChange={e => set('brand', e.target.value)} placeholder="BKE Academy" />
      </div>
      <div className="field-group">
        <label className="field-label">🎨 Màu chủ đạo</label>
        <div className="color-row">
          <input type="color" className="color-picker" value={theme.primary}
            onChange={e => set('primary', e.target.value)} />
          <input className="field-input" value={theme.primary}
            onChange={e => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && set('primary', e.target.value)} />
        </div>
      </div>
      <div className="field-group">
        <label className="field-label">🖼️ Màu nền</label>
        <div className="color-row">
          <input type="color" className="color-picker" value={theme.bg}
            onChange={e => set('bg', e.target.value)} />
          <input className="field-input" value={theme.bg}
            onChange={e => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && set('bg', e.target.value)} />
        </div>
      </div>
      <div className="field-group">
        <label className="field-label">✍️ Font chữ</label>
        <select className="field-input" value={theme.font} onChange={e => set('font', e.target.value)}>
          {['Be Vietnam Pro','Nunito','Montserrat','Raleway','Roboto','Open Sans','Inter','Lato'].map(f =>
            <option key={f}>{f}</option>
          )}
        </select>
      </div>
      <div className="field-group">
        <label className="field-label">🎯 Text nút CTA</label>
        <input className="field-input" value={theme.cta||''} onChange={e => set('cta', e.target.value)} placeholder="Đăng ký ngay →" />
      </div>
      <div className="field-group">
        <label className="field-label">🔗 Link đăng ký</label>
        <input className="field-input" type="url" value={theme.formlink||''} onChange={e => set('formlink', e.target.value)} placeholder="https://..." />
      </div>
    </div>
  )
}
