import type { Request, Response, NextFunction } from 'express';
import { getAuth } from 'firebase-admin/auth';

export interface AuthenticatedRequest extends Request {
  firebaseUid?: string;
  userEmail?: string;
}

export async function verifyFirebaseToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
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
  } catch {
    res.status(401).json({ error: 'Jeton Firebase invalide ou expiré.' });
  }
}