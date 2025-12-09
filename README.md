# Move-in Checklist (입주 체크리스트)
This is a web application to manage purchase items for moving into a new apartment, featuring real-time data synchronization using Firebase.

## Setup Instructions

### 1. Firebase Setup
To make this application work, you need to provide your own Firebase configuration.

1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Create a new project (or use an existing one).
3. In the project dashboard, click on the **Web** icon (</>) to create a web app.
4. Copy the `firebaseConfig` object provided.
5. Open `firebase-config.js` in this project.
6. Replace the placeholder values with your actual config.

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY_HERE",
    authDomain: "...",
    projectId: "...",
    // ...
};
```

7. In Firebase Console, go to **Firestore Database** and click **Create Database**.
8. Start in **Test Mode** (for development) or set up proper rules.
   - **Important**: In Test Mode, anyone with your config can read/write. For production, you should set up authentication and security rules.

### 2. Deployment

#### Vercel
1. Install Vercel CLI: `npm i -g vercel` (or just drag and drop the folder on vercel.com dashboard).
2. Run `vercel` in this directory and follow the prompts.

#### Firebase Hosting
1. Install Firebase tools: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize: `firebase init` (Select Hosting)
4. Deploy: `firebase deploy`

## Troubleshooting

### "Buttons not working" or "Script not loading"
If the buttons don't react when clicked:
1.  **Check Console**: Open Developer Tools (F12) and check the Console tab.
2.  **CORS / Module Error**: If you see errors about "CORS" or "modules", it's because you are opening `index.html` directly (file://).
    - **Solution**: Use a local server (e.g., VS Code "Live Server" extension, or `npx serve`, or `python -m http.server`).
3.  **Firebase Config Error**: If you see an alert saying "Firebase 설정이 완료되지 않았습니다", check your `firebase-config.js` and ensure valid API keys are pasted.

