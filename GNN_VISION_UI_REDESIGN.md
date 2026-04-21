# GNN Vision — UI Redesign Specification

> **Mục tiêu:** Thống nhất design language giữa Landing Page, User Dashboard và Admin Portal. Tất cả màn hình phải cùng một hệ design token: dark space theme, purple accent, consistent typography và spacing.

---

## 1. Design Tokens (áp dụng toàn bộ app)

### Color Palette

```css
:root {
  /* Background layers */
  --bg-base:        #08060F;   /* nền sâu nhất — toàn trang */
  --bg-surface:     #100C1E;   /* card, panel */
  --bg-elevated:    #1A1430;   /* hover, active state */
  --bg-overlay:     rgba(20, 14, 40, 0.85); /* modal, dropdown */

  /* Purple accent (brand primary) */
  --accent-primary:   #7B5EEA;
  --accent-secondary: #9B7FF5;
  --accent-subtle:    rgba(123, 94, 234, 0.15);
  --accent-border:    rgba(123, 94, 234, 0.35);

  /* Cyan/teal (secondary accent — viz highlight) */
  --cyan-primary:  #22D3EE;
  --cyan-subtle:   rgba(34, 211, 238, 0.12);

  /* Text */
  --text-primary:   #F0ECF8;
  --text-secondary: #A89FC4;
  --text-muted:     #6B6180;

  /* Semantic */
  --color-success: #22C55E;
  --color-warning: #F59E0B;
  --color-danger:  #EF4444;
  --color-info:    #22D3EE;

  /* Border */
  --border-subtle:  rgba(123, 94, 234, 0.2);
  --border-default: rgba(123, 94, 234, 0.35);
  --border-strong:  rgba(123, 94, 234, 0.6);
}
```

### Typography

```css
/* Font: Inter (Google Fonts) — thay thế font mặc định hiện tại */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

body { font-family: 'Inter', sans-serif; }

/* Scale */
--text-xs:   11px / 1.5;
--text-sm:   13px / 1.6;
--text-base: 15px / 1.7;   /* body mặc định */
--text-lg:   17px / 1.6;
--text-xl:   20px / 1.4;
--text-2xl:  28px / 1.3;
--text-3xl:  40px / 1.2;
--text-hero: 64px / 1.1;   /* headline lớn trên landing */

/* Weight chỉ dùng 3 mức */
--fw-normal:  400;
--fw-medium:  500;
--fw-bold:    700;
```

### Spacing & Radius

```css
--space-1:  4px;
--space-2:  8px;
--space-3:  12px;
--space-4:  16px;
--space-6:  24px;
--space-8:  32px;
--space-12: 48px;

--radius-sm: 6px;
--radius-md: 10px;
--radius-lg: 16px;
--radius-xl: 24px;
--radius-full: 9999px;
```

### Starfield Background (dùng chung toàn app)

```css
/* Áp dụng vào body hoặc .page-wrapper */
.starfield-bg {
  background-color: var(--bg-base);
  background-image:
    radial-gradient(ellipse 80% 50% at 50% -10%, rgba(123, 94, 234, 0.25), transparent),
    radial-gradient(ellipse 50% 30% at 80% 60%, rgba(34, 211, 238, 0.08), transparent);
  /* Particles bằng canvas.js hoặc tsparticles — giữ nguyên như hiện tại */
}
```

---

## 2. Shared Components

### 2.1 Navbar (dùng chung landing + dashboard)

**Vấn đề hiện tại:**
- Font chữ nav tabs không đều weight
- Nút "Đăng nhập" và "Bắt đầu ngay" thiếu spacing giữa 2 nút
- Logo icon quá nhỏ, không rõ ràng

**Spec mới:**

```
Layout: [Logo 140px] [Nav links center flex-1] [Actions 200px]

Logo:
  - Icon 28×28px + Text "GNN.VISION"
  - Font: 16px / fw-700 / letter-spacing: 0.08em
  - Màu: text-primary

Nav links (Desktop):
  - font-size: 14px / fw-500
  - color: text-secondary
  - hover: color text-primary + underline accent-primary 2px
  - Gap giữa links: 32px

Action buttons:
  - "Đăng nhập": variant ghost — border 1px border-default, px 20px py 9px, radius-full
  - "Bắt đầu ngay →": variant solid — bg accent-primary, px 20px py 9px, radius-full
  - Gap giữa 2 nút: 12px

Navbar container:
  - backdrop-filter: blur(20px) saturate(150%)
  - background: rgba(8, 6, 15, 0.75)
  - border-bottom: 1px solid var(--border-subtle)
  - height: 64px
  - position: sticky top-0 z-50
```

### 2.2 Button System

```css
/* Solid (primary action) */
.btn-solid {
  background: var(--accent-primary);
  color: #fff;
  border: none;
  padding: 10px 24px;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
  transition: all 0.2s;
}
.btn-solid:hover {
  background: var(--accent-secondary);
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(123, 94, 234, 0.4);
}

/* Ghost (secondary) */
.btn-ghost {
  background: transparent;
  color: var(--text-primary);
  border: 1px solid var(--border-default);
  padding: 9px 22px;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}
.btn-ghost:hover {
  background: var(--accent-subtle);
  border-color: var(--accent-secondary);
}

/* Danger */
.btn-danger {
  background: rgba(239, 68, 68, 0.15);
  color: var(--color-danger);
  border: 1px solid rgba(239, 68, 68, 0.3);
}
```

### 2.3 Card / Panel

```css
.card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 20px 24px;
}
.card:hover {
  border-color: var(--border-default);
}

/* Metric card (dashboard stats) */
.metric-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 20px;
}
.metric-card .value {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.1;
}
.metric-card .label {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-top: 6px;
}
```

### 2.4 Badge / Tag

```css
/* Status badges */
.badge-running  { background: rgba(123,94,234,0.2); color: #9B7FF5; border: 1px solid rgba(123,94,234,0.4); }
.badge-done     { background: rgba(34,197,94,0.15); color: #4ADE80; border: 1px solid rgba(34,197,94,0.3); }
.badge-queued   { background: rgba(245,158,11,0.15); color: #FCD34D; border: 1px solid rgba(245,158,11,0.3); }
.badge-error    { background: rgba(239,68,68,0.15);  color: #F87171; border: 1px solid rgba(239,68,68,0.3); }

.badge {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 500;
}
```

---

## 3. Landing Page

### Vấn đề hiện tại

| # | Vị trí | Vấn đề |
|---|--------|---------|
| 1 | Layout tổng | Hero bên trái + Login form bên phải — bố cục kỳ lạ, confusing UX |
| 2 | Typography | Font hero quá heavy, line-height chật |
| 3 | Login card | Nằm chễm chệ trên landing page — nên tách ra route riêng `/login` |
| 4 | Demo account box | Màu tím sáng quá nổi, chiếm visual weight không cần thiết |
| 5 | Stats row | 4 box stats có border không nhất quán |
| 6 | Testimonial | Màu nền card quote tối và blur, khó đọc |

### Spec mới — Full-width Hero

```
LANDING PAGE LAYOUT
─────────────────────────────────────────
[NAVBAR — sticky 64px]
─────────────────────────────────────────
[HERO SECTION — min-height 100vh, centered]

  Trên cùng: Badge nhỏ
    ┌──────────────────────────────┐
    │ 🚀 Đồ án PBL5 · Graph Neural │  ← pill badge, border accent-border
    └──────────────────────────────┘

  Headline (center-aligned):
    "Trực quan hóa"           ← text-hero, fw-700, text-primary
    "Mạng Nơ-ron Đồ thị"     ← gradient text: purple → cyan
    font-size: clamp(40px, 6vw, 72px)

  Subtext (max-width 560px, center):
    font-size: 17px, color: text-secondary, line-height: 1.7

  CTA Row (center):
    [Bắt đầu thử nghiệm →]  [Xem demo ↓]
    gap: 16px

  Stats row (3 items, center):
    3 MODEL TYPES · 6 TASK TYPES · RT REAL-TIME
    font-size: 13px, color: text-muted, fw-500, letter-spacing: 0.08em
    Số: 28px fw-700 text-primary
    Separator: | màu border-subtle

[HERO VISUAL — floating card, position absolute right/center]
    GNN Training Studio mockup card
    backdrop-filter: blur(24px)
    border: 1px solid border-default
    box-shadow: 0 32px 80px rgba(123,94,234,0.3)
    animation: float 4s ease-in-out infinite (translateY -8px)
```

### Features Section (giữ nguyên layout grid, cải thiện card)

```
[6 cards, 3 cột, gap 20px]

Mỗi card:
  - background: bg-surface
  - border: 1px solid border-subtle
  - border-radius: radius-lg (16px)
  - padding: 28px 24px
  - Hover: border-color → border-default + translateY(-3px)
  - Icon: 40×40px box với bg accent-subtle, radius-md, icon 20px

Icon box màu:
  - Trực quan hóa: cyan-subtle / cyan icon
  - Đa kiến trúc: accent-subtle / purple icon
  - Chỉ số: rgba(34,197,94,0.12) / green icon
  - Tải dữ liệu: rgba(245,158,11,0.12) / amber icon
  - Phân tích: accent-subtle / purple icon
  - Nghiên cứu: rgba(34,211,238,0.12) / cyan icon
```

### Models Section

```
[3 model cards: GCN, GAT, GraphSAGE]

Hiện tại: text bị wrap xấu (column quá hẹp)

Sửa:
  - Layout: horizontal tabs ở trên, content bên dưới (thay vì accordion dọc)
  - Active tab: border-bottom 2px accent-primary, color text-primary
  - Inactive: color text-muted
  - Content area: min-height 200px, padding 32px
  - Text mô tả: max-width 600px, font-size 15px, line-height 1.8
```

---

## 4. Login Page — Route `/login` (tách riêng)

### Vấn đề hiện tại

- Login form đặt trên landing page — sai UX pattern
- Demo account info box quá lớn và nổi bật
- Checkbox "Ghi nhớ" thiếu custom style

### Spec mới

```
LAYOUT: Full viewport, starfield background
  Centered card: max-width 460px, mx auto

CARD:
  background: var(--bg-overlay)
  backdrop-filter: blur(40px) saturate(150%)
  border: 1px solid var(--border-default)
  border-radius: var(--radius-xl)  /* 24px */
  padding: 40px

BÊN TRONG CARD:
  Logo (center): icon 32px + "GNN Vision" 20px fw-700
  Spacing: 8px

  Title: "Chào mừng trở lại"
    font-size: 24px, fw-700, text-primary, center

  Subtitle: "Nhập thông tin xác thực để truy cập hệ thống"
    font-size: 14px, text-secondary, center
    margin-bottom: 28px

  Demo account (thu gọn lại):
    Dạng "info chip" nhỏ thay vì box to:
    ┌─────────────────────────────────┐
    │ 💡 Demo: admin / admin123       │  ← font 12px, padding 8px 12px
    └─────────────────────────────────┘
    background: rgba(123,94,234,0.1)
    border: 1px dashed var(--border-subtle)
    margin-bottom: 20px

  Input fields:
    height: 48px
    background: rgba(255,255,255,0.05)
    border: 1px solid var(--border-subtle)
    border-radius: var(--radius-md)
    color: text-primary
    font-size: 15px
    padding: 0 16px 0 44px  /* icon bên trái */
    placeholder: text-muted
    focus:
      border-color: accent-primary
      box-shadow: 0 0 0 3px rgba(123,94,234,0.15)
      outline: none

  Checkbox "Ghi nhớ 30 ngày":
    Custom: 16×16px square, accent-primary checked color
    Label font-size: 13px text-secondary

  Quên mật khẩu: text-right, font-size 13px, color accent-secondary

  Submit button: btn-solid, width 100%, height 48px, font-size 15px fw-600
    Margin-top: 8px

  Register link: center, font-size 13px, text-secondary
    "Chưa có tài khoản?" + link "Đăng ký ngay" màu accent-secondary
```

---

## 5. Dashboard — User

### 5.1 Top Navigation Tabs

**Vấn đề hiện tại:** Tab "Node", "Link"... không có active state rõ ràng, icon và text không cân bằng

```
Tab bar: height 52px, border-bottom 1px border-subtle
Mỗi tab:
  - padding: 0 20px
  - font-size: 14px, fw-500
  - display: flex, align-items: center, gap: 7px
  - Icon: 16×16px, color inherit

Active tab:
  - color: text-primary
  - border-bottom: 2px solid accent-primary
  - background: accent-subtle (fade từ dưới lên)

Inactive tab:
  - color: text-muted
  - hover: color text-secondary, bg rgba(255,255,255,0.04)

Icons cho mỗi tab:
  Node:          ● (circle icon)
  Link:          🔗 (link icon)
  Graph:         ⬡ (hexagon)
  Community:     ⬡⬡ (cluster)
  Temporal:      ⏱ (clock)
  Heterogeneous: ◈ (diamond)
```

### 5.2 Left Panel (Dataset / Model / Config)

**Vấn đề hiện tại:**
- 3 tabs nhỏ trên đầu panel thiếu spacing
- Card dataset items font chữ bị wrap xấu (chữ "5,000 nodes · 15,000" xuống dòng lẻ)
- Active item highlight quá nhạt

```
Left panel: width 280px, border-right 1px border-subtle, bg: bg-surface

3 tabs (Dataset / Model / Config):
  height: 44px, border-bottom: 1px solid border-subtle
  Tab item: padding 0 16px, font-size 13px fw-500
  Active: color accent-secondary, border-bottom 2px accent-primary
  Inactive: color text-muted

Dataset cards (trong tab Dataset):
  padding: 12px 16px
  border-radius: radius-md
  gap: 8px

  Active card:
    background: accent-subtle
    border-left: 3px solid accent-primary
    .name: 14px fw-600 text-primary
    .meta: 12px text-muted (nodes · edges trên 1 dòng, white-space: nowrap + overflow hidden)

  Inactive card:
    background: transparent
    hover: bg rgba(255,255,255,0.04)

  Icon: 32×32px rounded bg accent-subtle, icon 16px

Model cards (tab Model):
  Tương tự dataset cards
  Thêm: category badge dưới title (COMMUNITY DETECT, NODE CLASS, ...)
  badge: font 10px, padding 2px 8px, radius-full
```

### 5.3 Graph Canvas (Main Area)

```
Canvas wrapper:
  border-radius: radius-lg
  overflow: hidden
  border: 1px solid border-subtle

Floating toolbar (top-right của canvas):
  position: absolute, top 12px, right 12px
  background: bg-overlay, backdrop-blur(12px)
  border: 1px solid border-subtle
  border-radius: radius-md
  padding: 4px
  Buttons: zoom-in, zoom-out, reset, screenshot (24×24px, icon-only)

Minimap (bottom-right):
  80×60px, bg bg-overlay, border radius-sm, border border-subtle
  Opacity 0.8, hover 1.0
```

### 5.4 Right Panel (Stats / Inspector / Visual Config)

**Vấn đề hiện tại:** Số stats (120, 192) font quá lớn so với label. Layout 2 cột stat tốt nhưng cần spacing hơn.

```
Right panel: width 260px, padding 16px, border-left 1px border-subtle

Section headers: font 11px fw-600 text-muted uppercase letter-spacing 0.08em
  Ví dụ: "📊 GRAPH STATS"

Stat grid (2×2):
  .stat-item:
    padding: 12px 14px
    background: bg-elevated
    border-radius: radius-sm
    border: 1px solid border-subtle

  .stat-value: font 22px fw-700 text-primary (bỏ font 32px hiện tại)
  .stat-label: font 11px text-muted uppercase

Node Inspector (collapsed khi chưa click):
  Placeholder: "Click một node trong đồ thị 3D"
  font 13px text-muted, text-center, padding 16px

Visual Config sliders:
  Label: 13px fw-500 text-secondary
  Slider track: height 4px, bg border-subtle, filled: accent-primary
  Slider thumb: 16×16px circle, bg accent-primary, hover scale(1.2)
  Value readout bên phải: 13px text-secondary min-width 32px

Layout select:
  background: bg-elevated
  border: 1px solid border-subtle
  border-radius: radius-sm
  color: text-primary
  font-size: 14px
  padding: 8px 12px
```

### 5.5 Bottom Status Bar

```
height: 36px
background: bg-surface
border-top: 1px solid border-subtle
padding: 0 24px
display: flex, align-items: center, gap: 32px

Items: [Pause icon] [Dataset: Fraud Transaction Network] [Model: —] [Status: Idle]
font: 12px text-muted
Status "Running": dot + text màu success
Status "Idle": text-muted
```

---

## 6. Dashboard — Home (sau login)

**Vấn đề hiện tại:** Greeting text + stats cards ổn nhưng Recent Jobs bảng bị overflow ra ngoài viewport

```
Greeting:
  font-size: 28px fw-700 text-primary + emoji
  Subtitle: font 14px text-secondary
  margin-bottom: 28px

"Quản lý Dataset" button: btn-solid (không phải outline hiện tại)

Stats grid (4 items):
  grid-template-columns: repeat(4, 1fr)
  gap: 16px
  Mỗi card: dùng .metric-card spec ở trên

Recent Jobs table:
  width: 100%, border-collapse: separate, border-spacing: 0
  Header: font 11px fw-600 text-muted uppercase, padding 8px 16px
  Row: padding 14px 16px, border-bottom 1px solid border-subtle
  Row hover: bg rgba(255,255,255,0.03)
  
  Columns: Job name | Model tag | Task tag | Progress bar | Status badge
  
  Progress bar:
    height: 4px, bg: border-subtle, radius-full
    Fill: accent-primary (gradient left→right)
    Width = progress%
```

---

## 7. Admin Portal — đồng bộ với User theme

**Vấn đề hiện tại:** Admin dùng nền đen `#0d0d1a` thuần, thiếu gradient và starfield. Font và card style khác hẳn user side.

### 7.1 Admin Sidebar

```
Hiện tại: nền tối phẳng, text trắng flat

Sửa:
  background: var(--bg-surface)
  border-right: 1px solid var(--border-subtle)
  width: 240px  (tăng từ ~160px hiện tại)
  padding-top: 20px

  Logo area: height 64px, padding 0 20px
    "GNN Admin" — font 16px fw-700
    icon 28×28px

  Nav items:
    padding: 10px 16px
    border-radius: radius-md
    font-size: 14px fw-500
    display: flex, align-items: center, gap: 10px
    color: text-secondary
    margin: 2px 8px

    Hover: bg accent-subtle, color text-primary
    Active: bg accent-subtle, color accent-secondary,
            border-left: 3px solid accent-primary

  Bottom status:
    position: sticky bottom
    padding: 12px 16px
    font-size: 12px
    .api-ok:   dot #22C55E + "API: OK"
    .gpu-warn: dot #F59E0B + "GPU: 76%"
```

### 7.2 Admin Header

```
Sửa từ nền đen flat → đồng bộ với user navbar:
  height: 64px
  background: rgba(8, 6, 15, 0.85)
  backdrop-filter: blur(20px)
  border-bottom: 1px solid var(--border-subtle)

Breadcrumb: font 13px text-muted (Admin / Portal)
  Separator: / màu text-muted
  Current page: text-secondary

Right side: notification badge + username + Logout button
  Logout: btn-ghost size nhỏ (padding 6px 14px)
```

### 7.3 Admin Dashboard Cards

```
Metric cards (24 Orgs, 187 Users, 12 Jobs):
  Dùng chung .metric-card như user side
  Thêm trending indicator: ↑3 today → font 12px color-success
                           Stable → font 12px text-muted

GPU Usage Timeline:
  bar: height 8px, border-radius full
  background: bg-elevated, border: 1px solid border-subtle
  Fill: gradient từ accent-primary → cyan-primary (left → right)
  Animated shimmer khi > 80%
  Label: font 14px fw-600 text-primary (76% Utilized → color warning nếu > 75%)

Top Active Orgs card:
  .card class, padding 20px 24px
  Header: "Top Active Organizations" — font 15px fw-600
  List item: flex, justify-between, padding 10px 0, border-bottom 1px border-subtle
  Org name: 14px text-primary
  Hours: 14px fw-600 text-secondary

Recent Registrations card:
  Tương tự, email items dạng list
  Avatar placeholder: 28×28px circle, initials, bg accent-subtle

Table (Organizations, Users pages):
  Dùng cùng table style với user side Recent Jobs
  Thêm: action column (Edit, Delete buttons dạng icon)
```

### 7.4 Admin thêm Starfield Background

```
Đồng bộ .starfield-bg vào admin layout wrapper:
  Giống hệt user side — cùng gradient radial, cùng particle canvas

⚠ Quan trọng: Đây là thay đổi lớn nhất cho admin.
Chỉ cần áp dụng class .starfield-bg vào root layout của admin,
các card/panel đã có bg riêng nên sẽ tự float lên trên nền.
```

---

## 8. Animation & Micro-interactions

```css
/* Global transition */
* { transition: color 0.15s, background-color 0.15s, border-color 0.15s, opacity 0.15s; }

/* Hover lift cho cards */
.card-hover:hover {
  transform: translateY(-2px);
  transition: transform 0.2s ease, border-color 0.2s;
}

/* Button press */
button:active { transform: scale(0.97); }

/* Floating hero widget */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-8px); }
}
.hero-widget { animation: float 4s ease-in-out infinite; }

/* Skeleton loading */
@keyframes skeleton-pulse {
  0%, 100% { opacity: 0.4; }
  50%       { opacity: 0.8; }
}
.skeleton {
  background: var(--bg-elevated);
  border-radius: var(--radius-sm);
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}

/* Page transitions */
.page-enter { opacity: 0; transform: translateY(8px); }
.page-enter-active { opacity: 1; transform: translateY(0); transition: all 0.25s ease; }
```

---

## 9. Checklist Fix theo thứ tự ưu tiên

### 🔴 Urgent (ảnh hưởng UX ngay)

- [ ] Tách Login form ra route `/login` — bỏ khỏi landing page
- [ ] Fix font chữ mô tả GCN model (đang wrap xấu thành cột hẹp)
- [ ] Thêm active state rõ ràng cho top navigation tabs (pill/underline)
- [ ] Fix dataset card text overflow trong left panel

### 🟡 Important (design consistency)

- [ ] Áp dụng starfield background cho Admin portal
- [ ] Đồng bộ metric card style giữa User dashboard và Admin
- [ ] Chuẩn hóa button styles theo spec (solid/ghost/danger)
- [ ] Thêm icon vào nav tabs (Node/Link/Graph...)
- [ ] Thu gọn demo account box trên login thành chip nhỏ

### 🟢 Enhancement (polish)

- [ ] Thêm floating toolbar cho Graph Canvas
- [ ] Hover animation cho feature cards (landing)
- [ ] Skeleton loading states
- [ ] Minimap cho graph viewer
- [ ] GPU usage bar animation (shimmer khi cao)
- [ ] Hero widget float animation

---

## 10. Font chữ chính xác cần thay

| Vị trí | Hiện tại | Nên dùng |
|--------|----------|----------|
| Toàn app body | System font hoặc không rõ | **Inter 400/500/700** |
| Hero headline | Nặng, không đều | Inter 700, clamp(40px, 6vw, 72px) |
| Nav links | Không thống nhất | Inter 500, 14px |
| Card labels (UPPERCASE) | Quá to | Inter 600, 11px, letter-spacing 0.08em |
| Stats số lớn (120, 192) | Quá to (32px+) | Inter 700, 22px |
| Code/model names | Serif hoặc lạc | **Inter Mono** hoặc `font-family: monospace` |

---

*File này dùng để guide AI/dev FE implement redesign. Mọi giá trị spacing, color, border đã được tính toán để đảm bảo visual consistency giữa 3 khu vực: Landing, User Dashboard, Admin Portal.*
