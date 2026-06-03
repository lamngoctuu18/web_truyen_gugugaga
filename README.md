# GuguGaga 🐧

> Trình đọc truyện tranh **cá nhân**, giao diện hiện đại, không cần đăng nhập — toàn bộ dữ liệu đọc (lịch sử, theo dõi, yêu thích, cài đặt) được lưu ngay trên trình duyệt.

Dữ liệu truyện được lấy real-time từ [OTruyen API](https://otruyenapi.com/) (công khai). Xây dựng với **Next.js 14 App Router**, **TypeScript**, **TailwindCSS**.

---

## ✨ Tính năng nổi bật

### Đọc truyện
- 📖 Trình đọc dạng cuộn dọc / từng trang
- ⌨️ Phím tắt: `←` / `→` chuyển chapter, scroll mượt
- 🎚️ Thanh công cụ nổi: lên/xuống đầu trang, chuyển chapter, mở cài đặt
- 💾 **Auto-save tiến độ** mỗi 2 giây, mở lại đúng vị trí cũ
- 🎨 3 chế độ nền đọc: trắng / đen / sepia
- 📐 Tuỳ chỉnh chiều rộng ảnh

### Cá nhân hoá (không cần tài khoản)
- 🕘 **Lịch sử đọc** — tự ghi lại theo từng truyện/chapter
- ⭐ **Theo dõi** — badge "Có chương mới" khi truyện cập nhật
- ❤️ **Yêu thích** — grid riêng, lọc theo thể loại
- 🌗 **Dark mode** (system / light / dark)
- 📤 **Sao lưu / khôi phục** dữ liệu cá nhân ra file JSON

### Trang chủ "Hero Carousel"
- 🎬 Carousel **5 cover** sliding mượt với `cubic-bezier` easing, không khựng
- 🌈 Nền hero **tự đổi màu** theo cover đang active (extract dominant color qua canvas)
- 🪟 Hiệu ứng **frosted glass** — thấy được background phía sau
- 📝 Tiêu đề + meta (trạng thái, chapter, thể loại) đồng bộ đổi theo truyện
- ⏸️ Pause khi hover, dot indicator có thể click

### Tìm kiếm
- 🔍 **Autocomplete debounced** 220ms — gợi ý truyện với ảnh bìa, status, chapter mới, thể loại
- 🗂️ Lưu từ khoá gần đây (tối đa 10), navigate bằng phím mũi tên
- 📂 Trang kết quả đầy đủ với phân trang

### Trải nghiệm & hiệu năng
- ⚡ Server Components mặc định, chỉ `"use client"` chỗ cần tương tác
- 🚀 **Edge caching** API qua Next.js `revalidate: 300s`
- 🖼️ Image proxy `/api/img` (CORS-enabled) + image proxy chính `/api/otruyen` (bypass CORS)
- 💀 Skeleton loading từng trang, lazy-load ảnh
- 📱 Responsive mobile-first (grid 2 → 6 cột)
- ♿ ARIA labels trên icon buttons

---

## 🧱 Kiến trúc

```
┌──────────────┐    ┌─────────────────────────┐    ┌─────────────────┐
│   Trình     │◀──▶│  Next.js 14 (App Router)│◀──▶│  OTruyen API    │
│   duyệt     │    │  + API Route Proxies    │    │  (otruyenapi)   │
│             │    │  /api/otruyen/[...]     │    │                 │
│ localStorage│    │  /api/img?url=...       │    │  CDN ảnh        │
│ (5 keys)    │    │                         │    │  (otruyencdn)   │
└──────────────┘    └─────────────────────────┘    └─────────────────┘
```

**localStorage namespaces:**
- `reader_settings` — theme, reader mode, image width, background
- `reader_history` — chapter + progress + lastReadAt
- `reader_follows` — danh sách theo dõi + so sánh chapter mới
- `reader_favorites` — yêu thích
- `reader_search_history` — 10 từ khoá gần nhất

---

## 🛠️ Tech stack

| Layer | Công nghệ |
|---|---|
| Framework | Next.js 14 App Router, React 18 |
| Ngôn ngữ | TypeScript 5 (strict) |
| Style | TailwindCSS 3.4, Inter (next/font) |
| Icon | lucide-react |
| Util | clsx, tailwind-merge |
| Data | OTruyen REST API |
| Hosting đề xuất | Vercel |

---

## 🚀 Chạy local

Yêu cầu Node.js ≥ 18.

```bash
npm install
npm run dev
```

Mở http://localhost:3000.

Build production:

```bash
npm run build
npm run start
```

---

## ☁️ Deploy lên Vercel

Project này được tối ưu sẵn cho Vercel — không cần config gì thêm.

### Cách 1: One-click qua GitHub (khuyên dùng)

1. **Push code lên GitHub**
   ```bash
   git init
   git add .
   git commit -m "init: GuguGaga manga reader"
   git branch -M main
   git remote add origin https://github.com/<your-username>/gugugaga.git
   git push -u origin main
   ```

2. **Import vào Vercel**
   - Vào https://vercel.com/new
   - Đăng nhập bằng GitHub → chọn repo `gugugaga`
   - Framework Preset: **Next.js** (tự detect)
   - Root Directory: `./`
   - Build Command: `next build` (mặc định)
   - Output Directory: `.next` (mặc định)
   - **KHÔNG cần env var nào cả** — base API là `https://otruyenapi.com/v1/api` đã hardcode trong `lib/utils.ts`
   - Nhấn **Deploy**

3. Sau khoảng 1–2 phút, app sẽ live tại `https://gugugaga-<random>.vercel.app`. Mỗi commit lên `main` sẽ tự deploy lại.

### Cách 2: Dùng Vercel CLI

```bash
npm i -g vercel
vercel login
vercel              # preview deploy
vercel --prod       # production deploy
```

### Custom domain

Trong Vercel dashboard → Project → **Settings → Domains** → Add `your-domain.com`, sau đó trỏ DNS theo hướng dẫn (CNAME → `cname.vercel-dns.com`).

### Lưu ý vận hành

- ⏱️ API OTruyen được proxy qua `/api/otruyen/[...]` với `Cache-Control: s-maxage=300` — Vercel Edge sẽ cache 5 phút, giúp giảm tải upstream.
- 🖼️ Ảnh CDN OTruyen được proxy qua `/api/img?url=...` (whitelist host) để có CORS header — phục vụ việc extract màu chủ đạo cho hero.
- 🗄️ Vì không có database, không cần Postgres / Redis / Blob. Tất cả persistence nằm trên client.
- 💸 Plan **Vercel Hobby (free)** đủ dùng cho cá nhân: 100GB bandwidth/tháng, unlimited request.

---

## 📁 Cấu trúc thư mục

```
app/
├── api/
│   ├── otruyen/[...path]/route.ts    # JSON API proxy
│   └── img/route.ts                  # CORS image proxy
├── danh-sach/[type]/                 # Truyện mới / hoàn thành / đang phát hành
├── doc-truyen/[comicSlug]/[chapterSlug]/  # Trình đọc
├── truyen-tranh/[slug]/              # Chi tiết truyện
├── the-loai/[slug]/                  # Thể loại
├── tim-kiem/                         # Kết quả tìm kiếm
├── lich-su/  theo-doi/  yeu-thich/  cai-dat/
├── layout.tsx  page.tsx  globals.css
└── images/                           # Ảnh nguồn
components/
├── HeroCarousel.tsx                  # Carousel + dynamic color + glass
├── Reader.tsx  ReaderToolbar.tsx     # Trình đọc client-side
├── Header.tsx  Footer.tsx
├── SearchBox.tsx                     # Autocomplete debounced
├── ComicCard.tsx  ComicGrid.tsx  ChapterList.tsx
├── ContinueReading.tsx  RecentSearches.tsx
├── FollowButton.tsx  FavoriteButton.tsx
├── ThemeProvider.tsx  ThemeToggle.tsx
├── Pagination.tsx  Skeleton.tsx
lib/
├── api.ts          # OTruyen fetch helpers (server-side, revalidate 300)
├── storage.ts      # localStorage namespaces + export/import
├── extractColor.ts # dominant color via canvas bucketing
├── types.ts        # API + entity types
└── utils.ts        # cn, formatDate, thumbUrl, labels
hooks/
└── useLocalStorage.ts  # cross-tab sync via storage event
public/
├── gugugagavt.jpg     # Logo avatar
└── hinhgugugaga.jpg   # Background ảnh
```

---

## 🗺️ Sitemap

| Route | Mô tả |
|---|---|
| `/` | Trang chủ + Hero Carousel + Đọc gần đây |
| `/danh-sach/truyen-moi` | Truyện mới cập nhật |
| `/danh-sach/dang-phat-hanh` | Đang phát hành |
| `/danh-sach/hoan-thanh` | Hoàn thành |
| `/danh-sach/sap-ra-mat` | Sắp ra mắt |
| `/the-loai` | Tất cả thể loại |
| `/the-loai/[slug]` | Truyện theo thể loại |
| `/truyen-tranh/[slug]` | Chi tiết truyện + danh sách chapter |
| `/doc-truyen/[comicSlug]/[chapterSlug]` | Trình đọc |
| `/tim-kiem?keyword=` | Kết quả tìm kiếm |
| `/lich-su` | Lịch sử đọc |
| `/theo-doi` | Truyện đang theo dõi |
| `/yeu-thich` | Truyện yêu thích |
| `/cai-dat` | Cài đặt + sao lưu / khôi phục |

---

## 🤝 Tín dụng

- Dữ liệu truyện: **[OTruyen.cc](https://otruyen.cc)** — cảm ơn API công khai
- Icons: [Lucide](https://lucide.dev)
- Font: [Inter](https://rsms.me/inter/) qua `next/font/google`

---

## 📜 License

Dùng cho mục đích **học tập & cá nhân**. Không thương mại hoá. Bản quyền truyện thuộc về OTruyen và các tác giả tương ứng.
