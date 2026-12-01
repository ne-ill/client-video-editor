# Google Drive API Setup Guide

This guide walks you through setting up Google Drive API for the Video Editor Platform. This replaces Firebase Storage (which requires billing) with Google Drive's free 15GB tier.

---

## 📋 Prerequisites

- Google account (the one you created for the platform)
- Firebase project already set up
- Basic understanding of OAuth 2.0

---

## 🔧 Step 1: Enable Google Drive API

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your Firebase project (or create a new one)
3. In the search bar, type **"Google Drive API"**
4. Click **Google Drive API** → **Enable**

---

## 🔧 Step 2: Configure OAuth Consent Screen

1. In Google Cloud Console, go to **APIs & Services** → **OAuth consent screen**
2. Select **External** user type
3. Fill in required fields:
   - **App name**: `VideoEdit Pro`
   - **User support email**: Your email
   - **Developer contact information**: Your email
4. Click **Save and Continue**
5. **Scopes** step: Click **Add or remove scopes**
   - Search for `drive.file` and select it
   - This scope only gives access to files the user creates/opens with your app
6. Click **Save and Continue**
7. **Test users**: Add your admin email (the Google account you created)
8. Click **Save and Continue**

---

## 🔧 Step 3: Create OAuth 2.0 Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Application type: **Web application**
4. Name: `VideoEdit Pro Web Client`
5. **Authorized JavaScript origins**:
   - `http://localhost:3000` (for development)
   - `https://yourdomain.com` (for production)
7. **Authorized redirect URIs**:
   - `http://localhost:3000/auth/drive/callback` (development)
   - `https://yourdomain.com/auth/drive/callback` (production)
8. Click **Create**
9. **Copy the Client ID and Client Secret** — you'll need these for `.env`

---

## 🔧 Step 4: Update .env File

Open `client/.env` and add:

```env
# Google Drive API (from Step 3)
VITE_GOOGLE_DRIVE_CLIENT_ID=your_client_id_from_step_3
VITE_GOOGLE_DRIVE_CLIENT_SECRET=your_client_secret_from_step_3
VITE_GOOGLE_DRIVE_REDIRECT_URI=http://localhost:3000/auth/drive/callback
```

---

## 🔧 Step 5: Test the Integration

1. Start the development server:
```bash
cd /home/shyam/Projects/video-editor-platform/client
npm run dev
```

2. Open `http://localhost:3000`
3. Sign in with Google (your admin account)
4. Go to **Dashboard**
4. You should see a **"Google Drive: Not Connected"** card
5. Click **"Connect Google Drive"**
6. You'll be redirected to Google's OAuth consent screen
7. Select your admin account
8. Grant permissions for "See, edit, create, and delete only the specific Google Drive files you use with this app"
9. You'll be redirected back to `/auth/drive/callback` → Dashboard
10. The card should now show **"Google Drive: Connected"**

---

## 🔧 Step 6: Test File Upload

1. Go to **Services** → Select a package → **Order Now**
2. Fill in requirements
3. On the **Upload** step, you should see the file upload component
4. Drag and drop a test video/image
5. Check your Google Drive at `drive.google.com`
5. You should see a folder: `VideoEdit Pro - Client Files` → `Order-<order-id>` → your file

---

## 🔧 Step 7: Admin Workflow (Optional)

For the admin to access client files:

1. **Option A**: Admin uses the same Google account
   - All files are in the admin's Google Drive
   - Admin can access directly at drive.google.com

2. **Option B**: Admin uses a different Google account
   - The app shares files with the admin email automatically
   - Admin receives email with access link
   - Admin can view files in "Shared with me" in Drive

---

## 📁 Folder Structure in Google Drive

The app automatically creates this structure:

```
My Drive/
└── VideoEdit Pro - Client Files/
    ├── Order-VE-2024-000123/
    │   ├── main_footage.mp4
    │   ├── broll_camera.mp4
    │   └── logo.png
    ├── Order-VE-2024-000124/
    │   └── ...
    └── Delivery/
        └── final_video.mp4
```

---

## 🗑️ Managing Storage (Free 15GB)

Since you're on the free tier, here's how to manage space:

### Automatic Cleanup (Recommended)

Add this to your Google Drive periodically:

1. Go to drive.google.com
2. Search: `in:"VideoEdit Pro - Client Files" modifiedTime < "2024-01-01"`
3. Select old orders → Delete

### Manual Cleanup After Delivery

After client confirms receipt:
1. Open the order folder
2. Delete raw footage (keep final delivery if needed)
3. Empty trash to reclaim space

### Monitor Usage

Check storage at: https://one.google.com/storage

---

## 🔒 Security Notes

| Scope | Access Level |
|-------|--------------|
| `drive.file` | **Only files created/opened by the app** — Cannot see other Drive files |
| `drive` | Full Drive access — **NOT used** |

The app uses `drive.file` scope, which means:
- ✅ Can create files in app-specific folders
- ✅ Can read files it created
- ✅ Can delete files it created
- ❌ Cannot see your personal Drive files
- ❌ Cannot access other apps' files

---

## 🐛 Troubleshooting

### "Error 400: redirect_uri_mismatch"
- Check that `VITE_GOOGLE_DRIVE_REDIRECT_URI` exactly matches what's in Google Cloud Console
- No trailing slashes, correct protocol (http vs https)

### "Error 403: access_denied"
- Make sure your admin email is added as a **Test User** in OAuth consent screen
- Or publish the app (requires verification)

### "Error 401: invalid_grant"
- Token expired — user needs to reconnect Google Drive
- Clear `driveTokens` from Firestore user document and reconnect

### Files not uploading
- Check browser console for errors
- Verify file size < 5GB (Google Drive API limit)
- Check network tab for failed requests

### "Insufficient storage" error
- Google Drive free tier is 15GB shared with Gmail/Photos
- Delete old files or upgrade to Google One (100GB = $1.99/month)

---

## 📱 Production Deployment

When deploying to production:

1. **Update OAuth credentials**:
   - Add production domain to Authorized JavaScript origins
   - Add production callback URL to Authorized redirect URIs

2. **Update .env.production**:
```env
VITE_GOOGLE_DRIVE_REDIRECT_URI=https://yourdomain.com/auth/drive/callback
```

3. **OAuth Consent Screen**:
   - Submit for verification (if >100 users)
   - Or keep as "Testing" with test users added

---

## 💡 Pro Tips

1. **Use a dedicated Google account** for the platform (not personal)
2. **Enable 2FA** on the admin Google account
3. **Set up Google One** (100GB for $1.99/month) when free tier runs out
4. **Use Drive's native features**:
   - Version history for revisions
   - Comments for client feedback
   - Shared drives for team collaboration (if you hire editors)
5. **Backup important projects** to local hard drive monthly

---

## 📞 Need Help?

- [Google Drive API Documentation](https://developers.google.com/drive/api)
- [OAuth 2.0 Playground](https://developers.google.com/oauthplayground) — Test API calls
- [Google Cloud Support](https://cloud.google.com/support)

---

## ✅ Quick Checklist

- [ ] Google Drive API enabled in Google Cloud Console
- [ ] OAuth consent screen configured (External, drive.file scope)
- [ ] OAuth 2.0 credentials created (Web application)
- [ ] Authorized origins and redirect URIs configured
- [ ] Client ID and Secret added to `.env`
- [ ] Admin email added as test user
- [ ] App runs locally, Google Drive connects successfully
- [ ] File upload works, files appear in Drive
- [ ] Folder structure created automatically

Once all checked, you're ready to use Google Drive for all file storage — **no billing required!** 🎉