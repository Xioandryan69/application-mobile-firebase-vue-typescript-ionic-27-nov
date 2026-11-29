import { initializeApp, getApps } from 'firebase-admin';
import dotenv from 'dotenv';
dotenv.config();
if (getApps().length === 0) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    initializeApp(projectId ? { projectId } : {});
}
//# sourceMappingURL=firebaseAdmin.js.map