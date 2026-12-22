# corp_admin — D&S admin panel

D&S lekalolar do'konining admin paneli:
- **Lekalolar**: nom va tavsif 4 tilda (uz, uz-Cyrl, ru, en), narx (0 = tekin), yosh, kiyim turi va fasllar. Har birida ochiq rasmlar va yopiq PDF fayllar bor.
- **Ma'lumotnomalar**: yosh kategoriyalari, kiyim turlari, jins va fasllar.
- **Buyurtmalar**: to'lovni qo'lda tasdiqlash yoki bekor qilish (Pending → Paid).
- **Xaridlar**: yuklab olish huquqlari; admin lekaloni sovg'a qilishi mumkin.
- **Foydalanuvchilar**: xodimlar va xaridorlar, rollar, bloklash.

Backend: [corp_dotnet_backend](https://github.com/okhmadjonov/corp_dotnet_backend) (.NET, port 8001).

## Ish rejimlari: live va demo

Sahifa ochilganda panel `VITE_API_URL/health` ni tekshiradi (2,5 soniya kutadi):

| Rejim | Qachon | Ma'lumot |
|---|---|---|
| **live** | backend javob berdi | hammasi .NET API'dan (`src/api/live/`), login backend'dagi akkaunt bilan |
| **demo** | backend topilmadi yoki `VITE_DEMO=true` | soxta ma'lumot (`src/api/mock/`), brauzerning `localStorage`'ida |

- Demo rejimda yuqorida sariq banner chiqadi, login sahifasida demo akkauntlar ko'rsatiladi
  (Super admin `998901234567` / `admin123`, Operator `998907654321` / `operator1`).
- "Demo ma'lumotni tiklash" (profil menyusi) demo bazani boshlang'ich holatga qaytaradi.
- Backend keyin yoqilsa — "Qayta ulanish" yoki sahifani yangilash yetarli.

Sahifalar faqat `src/api/*.ts` ni chaqiradi; u rejimga qarab `live/` yoki `mock/` ga yo'naltiradi
(ikkalasi bir xil interfeysda). Live rejimda access token xotirada, refresh token httpOnly cookie'da (`X-App: admin`),
401 kelsa bir marta `/auth/refresh` qilinadi.

## Ishga tushirish

```bash
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:8001, VITE_SITE_URL=http://localhost:8000
npm run dev               # http://localhost:5000 (backend CORS ro'yxatida shu manzil bo'lsin)
```

## Buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Tip tekshiruvi + production build |
| `npm run lint` | ESLint |

## Stack
Vite · React · TypeScript · React Router · React Query · SCSS Modules (UI kutubxonasi yo'q).
`@` = `src`. Uslub corp_front bilan bir xil: burgundy rang va D&S logo.
