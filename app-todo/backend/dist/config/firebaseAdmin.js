import { cert, getApps, initializeApp } from 'firebase-admin/app';
import dotenv from 'dotenv';
dotenv.config();
if (getApps().length === 0) {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    const projectId = process.env.FIREBASE_PROJECT_ID;
    if (serviceAccountJson) {
        const parsed = JSON.parse(serviceAccountJson);
        initializeApp({
            credential: cert(parsed),
            ...(projectId ? { projectId } : {}),
        });
    }
    else {
        // Utilise GOOGLE_APPLICATION_CREDENTIALS ou les ADC de l'environnement si défini
        initializeApp(projectId ? { projectId } : {});
    }
}
//# sourceMappingURL=firebaseAdmin.js.map