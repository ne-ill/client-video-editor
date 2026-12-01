# VideoEdit Pro — Video Editing Service Platform

A complete full-stack platform for freelance video editors to automate their order intake, file management, and delivery workflow. Built with **Neo Brutalism** design system.

## ✨ Features

### Client Features
- **Portfolio Gallery** — Filterable, searchable showcase of previous work
- **Transparent Pricing** — Package comparison with real-time price calculation
- **Multi-step Order Flow** — Package → Details → Upload → References → Review → Payment
- **Secure File Upload** — Drag & drop with validation, progress tracking, previews
- **Google Drive Integration** — 15GB free storage (no Firebase billing required)
- **Order Dashboard** — Real-time status tracking, stats, filtering
- **Built-in Communication** — Message thread with editor per order
- **Delivery Management** — Download final files or access Drive links

### Admin Features
- **Admin Dashboard** — Stats, recent orders, quick actions
- **Order Management** — View all orders, filter by status, update status
- **File Access** — Download client footage directly from Google Drive
- **Delivery Upload** — Upload final videos or add Drive/WeTransfer links
- **Portfolio Management** — Add/edit/remove portfolio items
- **Package Management** — Create/edit pricing packages and add-ons
- **Settings** — Configure business info, notification preferences

### Technical Features
- **Neo Brutalism UI** — Complete design system with 20+ components
- **Google Authentication** — Firebase Auth with role-based access
- **Firestore Database** — Real-time order tracking, messages, notifications
- **Google Drive Storage** — Free 15GB tier, no billing required
- **Responsive Design** — Mobile-first, works on all devices
- **Accessibility** — Semantic HTML, ARIA labels, focus management
- **Dark Mode Support** — Automatic via `prefers-color-scheme`

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client (React + Vite)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Pages     │  │  Components │  │    Contexts         │  │
│  │ • Home      │  │ • Button    │  │ • AuthContext       │  │
│  │ • Portfolio │  │ • Card      │  │ • OrderContext      │  │
│  │ • Services  │  │ • FileUpload│  │ • NotificationCtx   │  │
│  │ • Order     │  │ • Stepper   │  │                     │  │
│  │ • Dashboard │  │ • Modal     │  │                     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
            ┌───────────────┐   ┌───────────────┐
            │  Firebase     │   │ Google Drive  │
            │  • Auth       │   │  • File Store │
            │  • Firestore  │   │  • 15GB Free  │
            │  • Functions  │   │  • No Billing │
            └───────────────┘   └───────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Google account (for Firebase + Google Drive)
- Firebase project

### 1. Clone & Install
```bash
cd /home/shyam/Projects/video-editor-platform
npm install
cd client && npm install
```

### 2. Firebase Setup
Follow the detailed guide in [FIREBASE_SETUP.md](FIREBASE_SETUP.md):
- Enable Authentication (Google provider)
- Enable Firestore Database
- Set security rules
- Create web app config

### 3. Google Drive Setup (No Billing!)
Follow [GOOGLE_DRIVE_SETUP.md](GOOGLE_DRIVE_SETUP.md):
- Enable Google Drive API
- Configure OAuth consent screen
- Create OAuth 2.0 credentials
- Add credentials to `.env`

### 4. Configure Environment
```bash
cp client/.env.example client/.env
# Edit client/.env with your credentials
```

### 5. Run Development
```bash
# From root directory
npm run dev

# Or separately:
# Terminal 1: Client
cd client && npm run dev

# Terminal 2: Server (if using backend)
cd server && npm run dev
```

Open `http://localhost:3000` 🎉

---

## 📁 Project Structure

```
video-editor-platform/
├── client/                          # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                  # 20+ reusable UI components
│   │   │   ├── Layout.tsx
│   │   │   └── AdminLayout.tsx
│   │   ├── context/                 # React contexts
│   │   │   ├── AuthContext.tsx
│   │   │   ├── OrderContext.tsx
│   │   │   └── NotificationContext.tsx
│   │   ├── lib/
│   │   │   ├── firebase.ts          # Firebase client config
│   │   │   └── googleDrive.ts       # Google Drive API integration
│   │   ├── pages/                   # Page components
│   │   │   ├── Home.tsx
│   │   │   ├── Portfolio.tsx
│   │   │   ├── Services.tsx
│   │   │   ├── OrderPage.tsx        # 6-step order flow
│   │   │   ├── OrderSuccess.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Login.tsx
│   │   │   └── admin/               # Admin pages
│   │   ├── styles/
│   │   │   ├── neo-brutalism.css    # Complete design system
│   │   │   └── global.css
│   │   ├── App.tsx                  # Routing
│   │   └── main.tsx                 # Entry point
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── server/                          # Node.js backend (optional)
│   └── package.json
├── shared/                          # Shared types & constants
│   └── src/
│       ├── types/index.ts
│       └── constants/index.ts
├── FIREBASE_SETUP.md                # Firebase configuration guide
├── GOOGLE_DRIVE_SETUP.md            # Google Drive API guide
└── README.md
```

---

## 🔧 Configuration

### Firebase (`.env`)
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123:web:abc123
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
VITE_ADMIN_EMAIL=youradmin@gmail.com
```

### Google Drive (`.env`)
```env
VITE_GOOGLE_DRIVE_CLIENT_ID=your_client_id
VITE_GOOGLE_DRIVE_CLIENT_SECRET=your_client_secret
VITE_GOOGLE_DRIVE_REDIRECT_URI=http://localhost:3000/auth/drive/callback
```

---

## 💳 Payment Integration (Razorpay)

The platform is structured for Razorpay integration. When ready:

1. Get Razorpay API keys from [Dashboard](https://dashboard.razorpay.com)
2. Add to server `.env`:
```env
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx
```
3. Implement server-side verification in `server/src/services/payment.ts`
4. Enable payment step in `OrderPage.tsx`

---

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd client
npm run build
# Deploy dist/ folder
```

### Backend (Railway/Render/Fly.io)
```bash
cd server
npm run build
# Deploy with Node.js
```

### Firebase Hosting (Alternative)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

---

## 🔒 Security

| Layer | Implementation |
|-------|----------------|
| **Auth** | Firebase Google OAuth, admin email whitelist |
| **Database** | Firestore security rules (role-based) |
| **Files** | Google Drive `drive.file` scope (app-only access) |
| **Payment** | Server-side Razorpay signature verification |
| **API** | JWT token validation on protected routes |

---

## 🎨 Neo Brutalism Design System

The platform uses a complete custom design system:

- **Colors**: 6 accent variants (yellow, pink, blue, green, orange, purple)
- **Typography**: Space Grotesk (UI) + JetBrains Mono (code)
- **Shadows**: 8px offset, solid black/white
- **Borders**: 3px solid, sharp corners (0 radius)
- **Hover Effects**: Shadow extension + translate(-4px, -4px)
- **Components**: 20+ reusable components (Button, Card, Modal, Stepper, FileUpload, etc.)

See `client/src/styles/neo-brutalism.css` for full documentation.

---

## 📱 Mobile Support

- Responsive grid (1→2→3→4 columns)
- Mobile navigation drawer
- Touch-optimized file upload
- Sticky order summary (collapsible on mobile)
- All forms validated with clear error states

---

## 🛠️ Development

### Available Scripts
```bash
# Root
npm run dev          # Run client + server concurrently
npm run build        # Build all workspaces

# Client
npm run dev          # Vite dev server (port 3000)
npm run build        # TypeScript + Vite build
npm run preview      # Preview production build
npm run lint         # ESLint

# Server
npm run dev          # tsx watch mode
npm run build        # TypeScript compile
npm run start        # Run compiled JS
```

### Code Style
- TypeScript strict mode
- ESLint + Prettier
- Functional React components with hooks
- CSS Modules not needed (global design system)

---

## 📚 Documentation

- [Firebase Setup](FIREBASE_SETUP.md) — Complete Firebase configuration
- [Google Drive Setup](GOOGLE_DRIVE_SETUP.md) — Free storage integration
- [Neo Brutalism CSS](client/src/styles/neo-brutalism.css) — Design system reference

---

## 💡 Tips for Freelance Editors

1. **Start Free**: Google Drive 15GB = ~15-20 projects/month
2. **Upgrade Smart**: Google One 100GB = $1.99/month when needed
3. **Auto-cleanup**: Delete raw footage after client confirms delivery
4. **Use Drive Features**: Version history, comments, shared folders
4. **Backup Monthly**: Download important projects to local drive

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📄 License

MIT License — Free for personal and commercial use.

---

## 🆘 Support

- **Issues**: GitHub Issues
- **Firebase Docs**: https://firebase.google.com/docs
- **Google Drive API**: https://developers.google.com/drive/api
- **Razorpay Docs**: https://razorpay.com/docs

---

**Built with Neo Brutalism principles**: Bold. Unapologetic. Functional. 🎬