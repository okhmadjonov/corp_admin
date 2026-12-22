# corp_admin — D&S admin panel

D&S lekalolar do'konining admin paneli:
- **Lekalolar**: nom va tavsif 4 tilda (uz, uz-Cyrl, ru, en), narx (0 = tekin), yosh, kiyim turi va fasllar. Har birida ochiq rasmlar va yopiq PDF fayllar bor.
- **Ma'lumotnomalar**: yosh kategoriyalari, kiyim turlari, jins va fasllar.
- **Buyurtmalar**: to'lovni qo'lda tasdiqlash yoki bekor qilish (Pending → Paid).
- **Xaridlar**: yuklab olish huquqlari; admin lekaloni sovg'a qilishi mumkin.
- **Foydalanuvchilar**: xodimlar va xaridorlar, rollar, bloklash.

Backend: [corp_dotnet_backend](https://github.com/okhmadjonov/corp_dotnet_backend) (.NET, port 8001).

## Demo rejim (hozir)

Backend endpoint'lari tayyor bo'lguncha panel **soxta ma'lumot** bilan ishlaydi:
- Ma'lumotlar `src/api/mock/` papkasida yaratiladi va brauzerning `localStorage`'ida saqlanadi.
- Ularni profil menyusidagi "Demo ma'lumotni tiklash" bilan boshlang'ich holatga qaytarasiz.

Demo akkauntlar login sahifasida ko'rsatilgan: Super admin va Operator.

`src/api/*.ts` modullaridagi funksiyalar .NET API'ga mos (Guid id, `...Translate` jadvallari, `OrderStatus`, `PurchaseSource`). Real API'ga o'tishda faqat shu modullarning ichki qismi almashtiriladi, sahifalar o'zgarmaydi.

## Ishga tushirish

```bash
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:8001, VITE_SITE_URL=http://localhost:8000
npm run dev               # http://localhost:5000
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
