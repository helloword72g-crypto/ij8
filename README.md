# ⚡ SwiftPay — Render Deploy Package (User App + Admin Panel)

Everything in this ZIP is ready to push to GitHub and deploy on Render — **2 separate services**.

```
swiftpay-final/
├── user-app/          ← Customer-facing app (Google Login + Firebase)
│   ├── src/
│   │   ├── App.jsx
│   │   ├── LoginPage.jsx
│   │   ├── firebase.js
│   │   └── index.js
│   ├── public/index.html
│   ├── package.json
│   └── render.yaml
│
├── admin-panel/       ← Admin dashboard (manage users, funds, etc.)
│   ├── src/
│   │   ├── App.jsx
│   │   └── index.js
│   ├── public/index.html
│   ├── package.json
│   └── render.yaml
│
└── README.md          ← this file
```

---

## ⚠️ IMPORTANT — Firebase Setup First (5 min, one-time)

The user app uses **real Google Login**. Before deploying, enable it:

1. Go to → https://console.firebase.google.com
2. Open project **stake-89131**
3. **Authentication → Sign-in method → Google → Enable** → Save
4. **Firestore Database → Create database → Production mode → asia-south1 → Enable**
5. **Firestore → Rules** tab → paste this → **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      match /upiAccounts/{upiId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      match /transactions/{txId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

Without this, Google Login will show an error. Do this once before deploying.

---

## 🚀 Deploy Steps — Render.com

Render needs your code on **GitHub** first (it can't deploy a raw ZIP). Here's the full path:

### Step 1 — Create 2 GitHub repos

Go to https://github.com/new and create two **empty** repositories:
- `swiftpay-user-app`
- `swiftpay-admin-panel`

(Don't add README/license when creating — keep them empty.)

### Step 2 — Push user-app to GitHub

Open terminal/Git Bash, unzip this package, then:

```bash
cd swiftpay-final/user-app
git init
git add .
git commit -m "SwiftPay user app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/swiftpay-user-app.git
git push -u origin main
```

### Step 3 — Push admin-panel to GitHub

```bash
cd ../admin-panel
git init
git add .
git commit -m "SwiftPay admin panel"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/swiftpay-admin-panel.git
git push -u origin main
```

### Step 4 — Deploy user-app on Render

1. Go to https://render.com → Sign up / Log in (use GitHub login — easiest)
2. Click **New + → Web Service**
3. **Connect** your `swiftpay-user-app` repo
4. Fill in:

| Field | Value |
|---|---|
| Name | `swiftpay-user-app` |
| Runtime | Node |
| Build Command | `npm install && npm run build` |
| Start Command | `npx serve -s build -l $PORT` |
| Instance Type | Free |

5. Click **Create Web Service** → wait 3-5 min
6. You'll get a URL like `https://swiftpay-user-app.onrender.com`

### Step 5 — Deploy admin-panel on Render

Repeat Step 4 but:
- Connect `swiftpay-admin-panel` repo instead
- Name it `swiftpay-admin-panel`
- Same Build/Start commands

You'll get a second URL like `https://swiftpay-admin-panel.onrender.com`

### Step 6 — Add your Render URL to Firebase

1. Firebase Console → **Authentication → Settings → Authorized domains**
2. Click **Add domain** → paste your `swiftpay-user-app.onrender.com` URL (without https://)
3. Save

**Without this step, Google Login will fail on the live site with an "unauthorized domain" error.**

---

## ✅ Done — Test it

- Open your user-app URL on phone or browser
- Tap **"Continue with Google"** → real Google login popup
- Sign in → app opens with your name + photo
- Go to UPI page → toggle sale ON → select a fund → it all saves to Firestore in real-time
- Admin panel URL shows the full dashboard (currently demo data — see note below)

---

## 📝 Notes

- **User app** = fully wired to Firebase. Real login, real data, real-time sync. Nothing opens without login.
- **Admin panel** = UI is complete and fully interactive, but currently runs on local demo data (not yet connected to the same Firestore as the user app). If you want the admin panel to show real live users/transactions from Firestore, tell me — I'll wire it up next.
- Free Render services sleep after 15 min of inactivity — first load after sleep takes ~30-50 sec to wake up. This is normal on the free tier.

---

## 🖥️ Test Locally First (optional but recommended)

Before pushing to GitHub, you can test on your PC if you have Node.js installed (https://nodejs.org):

```bash
cd swiftpay-final/user-app
npm install
npm start
```
Opens at `http://localhost:3000` — Google login works locally too since `localhost` is auto-authorized by Firebase.

```bash
cd swiftpay-final/admin-panel
npm install
npm start
```
Opens at `http://localhost:3000` (or 3001 if user-app is still running).
