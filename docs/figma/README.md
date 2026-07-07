# DonateHub — Figma Kit

Everything needed to produce the required Figma file in ~15 minutes.

## What's in this folder

- `wireframes/` — 13 wireframe SVGs (Figma imports SVG as **native, editable vector layers**):

  **Desktop set (1440×900):**
  - `wf-01-login-desktop.svg` — Login page
  - `wf-02-dashboard-desktop.svg` — Donor Dashboard
  - `wf-03-admin-panel.svg` — Admin Panel
  - `wf-04-reports-analytics.svg` — Reports / Analytics
  - `wf-05-donate-flow.svg` — Donation flow (main feature)
  - `wf-06-mobile-dashboard.svg` — Mobile dashboard (original)
  - `wf-07-landing-desktop.svg` — Landing page

  **Mobile set (390×844) — complete page coverage:**
  - `wf-m-01-landing.svg` — Landing
  - `wf-m-02-login.svg` — Login
  - `wf-m-03-dashboard.svg` — Donor Dashboard
  - `wf-m-04-donate-flow.svg` — Donation flow, Step 1–2 (2×2 cause grid + amount)
  - `wf-m-05-admin-panel.svg` — Admin Panel (stats + user management)
  - `wf-m-06-analytics.svg` — Reports / Analytics
  - `wf-m-07-register.svg` — Register
  - `wf-m-08-admin-login.svg` — Admin Login
  - `wf-m-09-donate-review.svg` — Donation flow, Step 3 (review)
  - `wf-m-10-donate-success.svg` — Donation flow, Step 4 (success)
  - `wf-m-11-deposit-method.svg` — Deposit, Step 1 (choose channel)
  - `wf-m-12-deposit-form.svg` — Deposit, Step 2 (details)
  - `wf-m-13-deposit-review.svg` — Deposit, Step 3 (review)
  - `wf-m-14-deposit-success.svg` — Deposit, Step 4 (success)
  - `wf-m-15-donations-history.svg` — Donations History
  - `wf-m-16-payment-methods.svg` — Payment Methods
  - `wf-m-17-settings.svg` — Settings
  - `wf-m-18-admin-menu.svg` — Admin Menu
- `../screenshots/` — 18 high-fidelity captures of the live system (desktop, mobile, tablet) to use as the "Figma Prototype Screens"

## Step-by-step: build the Figma file

### 1. Create the file
1. Go to https://figma.com → **New design file**
2. Rename it: **DonateHub — UI/UX Design** (top-left title)

### 2. Import the wireframes (Page 1)
1. Rename Page 1 to **Wireframes**
2. Drag all 7 SVG files from `docs/figma/wireframes/` into the canvas
3. Arrange them in a row — done. Each one is fully editable vectors (rectangles, text, colors)

### 3. Import the high-fidelity screens (Page 2)
1. Add a page named **Prototype Screens**
2. Drag in all images from `docs/screenshots/` (01–18)
3. Optional but impressive: select each image → right-click → **Frame selection** so each becomes a named frame (rename frames: "Login", "Dashboard", "Admin Panel", etc.)

### 4. OPTIONAL — fully editable high-fidelity design (best grade)
Instead of static screenshots, import the live site as **editable Figma layers**:
1. In Figma: **Resources (Shift+I) → Plugins → search "html.to.design" → Run**
2. Paste `https://donatehub-seven.vercel.app/` and import — repeat for `/login.html`, `/dashboard.html`, `/donate.html`, `/analytics.html`, etc.
3. The plugin recreates each page as real Figma frames with layers, text, and auto-layout
   (Free tier allows a limited number of imports per day — prioritize Login, Dashboard, Donate, Admin, Analytics)

### 5. Add the prototype flow (for "user flow / navigation flow")
1. Switch to **Prototype** mode (top-right toggle)
2. Drag connection arrows: Landing → Register → Login → Dashboard → Donate → Review → Success; Dashboard → Deposit → …; Admin Login → Admin Menu → Analytics
3. Press ▶ Present to demo the clickable flow

### 6. Share link for the documentation
1. Click **Share** (top right) → set **Anyone with the link → can view**
2. **Copy link** and paste it into:
   - `docs/DonateHub-Final-Documentation.md` → §5.3 (Figma File Link) and Appendix G
3. Export frames for printing: select all frames → Export → PNG 2x → attach to the printed Chapter 5

## Frame checklist (required by the rubric)

| Required screen | Desktop wireframe | Mobile wireframe | Hi-fi screenshot |
|---|---|---|---|
| Login Page | wf-01 | wf-m-02 | 03-login.png |
| Dashboard | wf-02 | wf-m-03 | 05-dashboard.png |
| Reports | wf-04 | wf-m-06 | 16-analytics-dashboard.png |
| Admin Panel | wf-03 | wf-m-05 | 14/15-admin*.png |
| Main Feature Page (Donate) | wf-05 | wf-m-04 | 06/07-donate*.png |
| Mobile View | wf-06 | wf-m-01…06 | 12/13-mobile*.png |
| Desktop View | wf-07 | — | 01-landing.png |
