# SESSION LOG — PET Travel

Next.js 15 storefront (`Client/`) + Strapi 4.20 CMS (`Server/`, SQLite).
อ่านไฟล์นี้ก่อนเริ่ม session ใหม่ อัปเดตตอนจบ session.

---

## 2026-08-12 — Session 1

### สิ่งที่ทำไปแล้ว

**1. ทำให้โปรเจกต์รันได้ (เดิมพังมาตั้งแต่ commit merge PR #55)**

- `better-sqlite3@8.6.0` build ไม่ผ่านบน Node 22 (ไม่มี prebuilt binary, compile จาก source fail)
  → bump เป็น `^11.5.0` ใน `Server/package.json`
- **merge conflict markers ค้างใน repo** ทำให้ `/` และ `/Package` พัง 500 (Syntax Error):
  - `Client/src/app/page.jsx` (706 → 487 บรรทัด)
  - `Client/src/app/Package/page.jsx` (522 → 355 บรรทัด)
  - เลือกฝั่ง **HEAD** ทั้งหมด เพราะฝั่ง `origin/main` พังจริง — อ้าง `filteredTours`
    ที่ไม่ได้ประกาศ, ใช้ mock data, ยิง endpoint `/api/recommended-pakages` ที่ไม่มีอยู่

**2. ย้ายที่ทำงานไป `G:\PET-travel`**

- copy ครบ 86,539 ไฟล์ รวม `node_modules` + native binding → ไม่ต้อง `npm install` ใหม่
- ต้นฉบับที่ `C:\Users\fyimn\P1T2\PET-travel` **ยังอยู่** (ตั้งใจไม่ลบ)

**3. กู้เรื่องรูป + seed content ใหม่**

ปัญหาเดิม: `Server/public/uploads/*` อยู่ใน `.gitignore` มาตลอด รูปจริงไม่เคยเข้า repo
→ DB มี 8 file records ที่ชี้ไฟล์ที่ไม่มีบนดิสก์ และ `packages` เหลือ 2 แถวเป็น test data

- ใช้รูป 12 ใบใน `Client/public/PPP` (มากับ repo, ไม่เคยหาย) — อ่านทุกรูปแล้วจับคู่กับทัวร์จริง
- เขียน `Server/scripts/seed-packages.js` → 7 ทัวร์ภูเก็ต + 20 reviews
- เขียน `Server/scripts/seed-payments.js` → 5 payments + สลิป, ล้าง dead media records
- ค่า `timeOfTour` / `specials` ตั้งให้ตรงกับที่ `usePackages.jsx` ใช้จริง ฟิลเตอร์บน `/Package` เลยทำงานได้
- ผลลัพธ์: `files` 14 records, **missing on disk = 0**

**4. แยกเป็น repo ใหม่ public**

- repo เดิม `ProjectGroup2t2/PET-travel` → **404 ทั้ง repo และ org** เข้าไม่ได้แล้ว
- พบว่า `.gitignore` ทั้งสองฝั่ง**ไม่มีบรรทัด `.env`** (Strapi/Next default มี แต่ถูกลบออก)
  → ทีมเลย commit `Server/.env` (3 commits) และ `Server/.tmp/data.db` (13 commits) ขึ้น repo
  ซึ่งมี signing keys ทั้งชุด + password hash ของทุกคนในทีม
- ตัดสินใจ: เริ่ม git history ใหม่ ไม่แบก commit เก่ามา
  - `.gitignore` เพิ่ม `.env`, `.env.*`, `.tmp/`, `*.db`
  - **rotate keys ใหม่ทั้งหมด** — `APP_KEYS`, `JWT_SECRET`, `ADMIN_JWT_SECRET`,
    `API_TOKEN_SALT`, `TRANSFER_TOKEN_SALT` (ของเก่าถือว่าหลุดแล้ว)
  - เจอ hardcoded admin password เป็น fallback ใน seed scripts ตอนสแกนก่อน commit
    → แก้ให้อ่านจาก `.env` ผ่าน `dotenv` แทน, throw ถ้าไม่มี
  - เพิ่ม `.env.example` ทั้งสองฝั่ง + `README.md` (setup + seed guide)
- push → **https://github.com/yimwired/PET-travel** (public, 139 ไฟล์, 1 commit)
- ตรวจของจริงบน GitHub หลัง push: ไฟล์ที่ match `env|db|tmp` มีแค่ `.env.example` ค่าว่าง

### สถานะปัจจุบัน

- ทุก route ตอบ 200: `/`, `/Package`, `/login`, `/register`, `/about-us`, `/cart`,
  `/Profile`, `/Wishlists`, `/History`, `/payment`, `/admin`
- Strapi boot ปกติด้วย key ใหม่ · admin login ใช้ password เดิมได้ (hash ไม่ผูกกับ JWT secret)
- ข้อมูล: 7 packages / 12 images / 20 reviews / 5 payments

### Backup

| ที่ | มีอะไร |
| --- | --- |
| `C:\Users\fyimn\P1T2\PET-travel` | ต้นฉบับ + git history เดิม 100 commits |
| `G:\PET-travel-backup-before-rewrite` | สำเนาก่อนลบ `.git` เดิม |
| `Server/.tmp/data.db.bak-before-seed` | DB ก่อน seed |

ลบได้เมื่อมั่นใจว่าไม่ต้องย้อน

---

## Next Step

1. **`isAvailable` ไม่ตรงกับ schema** — `Client/src/app/page.jsx` เช็ค
   `isAvailable === "sold_out"` แต่ enum จริงคือ `Available` / `Not Available`
   → badge "Sell Out" ไม่มีทางขึ้นเลย ต้องเลือกว่าจะแก้ฝั่งไหน
2. **legacy next/image props** — `/login` ใช้ `layout` / `objectFit` ที่ Next 13+ เลิกใช้แล้ว
   (ขึ้น warning ทุกครั้งที่โหลดหน้า) รัน codemod หรือแก้มือ
3. ยังไม่ได้รัน `/code-review` และ `/security-review` — ไฟล์ที่แตะเกี่ยวกับ auth/env/secrets
4. `history-package` content-type ยังไม่มี seed data — หน้า `/History` เลยว่าง
5. payment slip ตอนนี้ใช้ `qr.png` เป็น placeholder ไม่ใช่สลิปจริง

## Scope ที่น่าสนใจแต่ยังไม่ทำ

- Deploy — Client ขึ้น Vercel ได้เลย แต่ Strapi + SQLite ต้องหา host ที่มี persistent disk
  (Railway / Render) หรือย้ายไป Postgres ก่อน
- `Server/package.json` engine ระบุ Node `<=20.x` แต่รันจริงบน 22 ได้ — ควร pin ให้ตรงความจริง
- Strapi 4.20 ตกรุ่นแล้ว (v5 ออกนานแล้ว) — อัปเกรดเป็นงานใหญ่ ค่อยคิดตอนจะ deploy จริง
- ยังไม่มี test เลยสักตัว
