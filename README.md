# Christmas Wonderland 3D

Full-stack Next.js 15 + TypeScript + Tailwind CSS + Three.js + Framer Motion luxury 3D personalized Christmas greeting card SaaS platform.

## Features
- **Cinematic 3D Hero (`HeroScene3D`)**: Three.js winter wonderland with layered Christmas tree, glowing fairy lights, ornaments, gift boxes, snow-covered ground, atmospheric fog, snowfall, and mouse parallax.
- **Interactive Card Studio (`CardCreator` + `CardPreview3D`)**: Live recipient/sender names, custom message editor (fonts, alignment, size, colors, emojis, suggestions), JPG/PNG/WebP photo upload with zoom/pan crop and 4 frames, 8 luxury templates, front/back rotation, 3D card opening, and PNG download.
- **Persistent Shareable Links (`/card/[token]`)**: Built-in `node:sqlite` database + non-public token-gated image storage (`/api/media/[token]`), Open Graph metadata, WhatsApp/Telegram/Email/Facebook/Web Share API.
- **Monetization & Secure Admin (`/admin`)**: Razorpay server-side order + HMAC signature verification architecture (locked until keys are configured) and HMAC cookie-authenticated admin dashboard.

## Environment Variables
Copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD` and `SESSION_SECRET` (plus optional `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`).
