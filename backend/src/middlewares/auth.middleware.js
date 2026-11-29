import { getAuth } from 'firebase-admin/auth';
export async function verifyFirebaseToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Jeton d’authentification manquant.' });
        return;
    }
    const idToken = authHeader.slice('Bearer '.length).trim();
    try {
        const decodedToken = await getAuth().verifyIdToken(idToken);
        req.firebaseUid = decodedToken.uid;
        req.userEmail = decodedToken.email ?? '';
        next();
    }
    catch {
        res.status(401).json({ error: 'Jeton Firebase invalide ou expiré.' });
    }
}
//# sourceMappingURL=auth.middleware.js.map