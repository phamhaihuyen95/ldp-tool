// src/components/SectionList.jsx
import { TYPE_ICONS } from '../utils/parser'

export default function SectionList({ sections, selectedIdx, onSelect, onMove, onDelete }) {
  if (!sections.length) return (
    <div className="empty-sections">Chưa có sections. Import HTML trước.</div>
  )

  return (
    <div className="section-list">
      {sections.map((s, i) => (
        <div key={s.id || i}
          className={`section-item ${selectedIdx === i ? 'selected' : ''}`}
          onClick={() => onSelect(i)}>
          <div className="section-item-icon">{TYPE_ICONS[s.type] || TYPE_ICONS.default}</div>
          <div className="section-item-info">
            <div className="section-item-name">{s.name.substring(0, 32)}{s.name.length > 32 ? '…' : ''}</div>
            <div className="section-item-meta">{s.type} · {s.texts.length}t · {s.imgs.length}i · {s.btns.length}b</div>
          </div>
          <div className="section-item-controls" onClick={e => e.stopPropagation()}>
            <button className="icon-btn" title="Lên" onClick={() => onMove(i, -1)}>↑</button>
            <button className="icon-btn" title="Xuống" onClick={() => onMove(i, 1)}>↓</button>
            <button className="icon-btn danger" title="Xóa" onClick={() => onDelete(i)}>×</button>
          </div>
        </div>
      ))}
    </div>
  )
}
