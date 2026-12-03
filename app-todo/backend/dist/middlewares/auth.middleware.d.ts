import type { Request, Response, NextFunction } from 'express';
export interface AuthenticatedRequest extends Request {
    firebaseUid?: string;
    userEmail?: string;
}
export declare function verifyFirebaseToken(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=auth.middleware.d.ts.map