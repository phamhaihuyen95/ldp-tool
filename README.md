# LDP Clone Tool — v1

Tool clone & chỉnh sửa Landing Page, deploy trên Netlify.

## Deploy trong 5 phút

### 1. Push lên GitHub
```bash
git init
git add .
git commit -m "LDP Clone Tool v1"
git remote add origin https://github.com/YOUR_USERNAME/ldp-tool.git
git push -u origin main
```

### 2. Connect Netlify
1. Vào [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import from Git**
2. Chọn repo vừa push
3. Build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**

### 3. Bật Netlify Identity (Invite-only auth)
1. Site dashboard → **Integrations** → **Identity** → **Enable**
2. **Settings → Identity → Registration** → chọn **Invite only**
3. Để invite người dùng: **Identity tab → Invite users** → nhập email

### 4. Bật Netlify Blobs (lưu projects)
Netlify Blobs được enable tự động khi deploy Functions.
Không cần config thêm.

### 5. Invite người dùng
- Site dashboard → **Identity** → **Invite users**
- Nhập email → họ nhận link đặt mật khẩu → đăng nhập được

## Local Development
```bash
npm install
npm run dev
# Mở http://localhost:5173
```

## Cấu trúc project
```
ldp-tool/
├── netlify/
│   └── functions/
│       ├── crawl.js        # Proxy crawler (bypass CORS)
│       └── projects.js     # Save/load projects (Netlify Blobs)
├── src/
│   ├── components/
│   │   ├── SectionEditor.jsx
│   │   ├── SectionList.jsx
│   │   └── ThemePanel.jsx
│   ├── hooks/
│   │   └── useAuth.js      # Netlify Identity
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Editor.jsx
│   │   └── LoginPage.jsx
│   ├── utils/
│   │   ├── api.js
│   │   └── parser.js       # HTML parser & builder
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── index.html
├── netlify.toml
├── package.json
└── vite.config.js
```

## Features v1
- ✅ Crawl URL qua server (không bị CORS)
- ✅ Parse HTML → sections tự động
- ✅ Chỉnh sửa text, button, image, video từng section
- ✅ Theme global: màu, font, CTA
- ✅ Sắp xếp, xóa sections
- ✅ Preview live trong editor
- ✅ Export HTML → download
- ✅ Login invite-only (Netlify Identity)
- ✅ Lưu/load projects (Netlify Blobs)

## Roadmap v2
- [ ] Chrome Extension (1-click clone từ tab đang mở)
- [ ] Drag & drop sections
- [ ] Template library
- [ ] Multi-page support
- [ ] Deploy thẳng lên VPS qua FTP
