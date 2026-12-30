import {type Request, type Response, type NextFunction} from 'express';
import {z} from 'zod';
import {sessionService, type Session} from '../services/session.service.ts';
import {configService} from '../services/config.service.ts';
import {SHARED_CONSTANTS} from '@shared/logic';

const CookieSchema = z.record(z.string(), z.string());

/**
 * Authenticated request type.
 */
export type AuthRequest = Request & {
	/** Session data. */
	session?: Session;
	/** Session ID. */
	sid?: string;
};

/**
 * Validates the session cookie and updates last active timestamp.
 * @param req - Request.
 * @param res - Response.
 * @param next - Next function.
 */
export const authGuard = (req: Request, res: Response, next: NextFunction): void => {
	const cookies = CookieSchema.parse(req.cookies);
	const sid = cookies[SHARED_CONSTANTS.COOKIE_NAME];
	if (sid === undefined) {
		res.status(401).json({error: 'Unauthorized'});
		return;
	}

	const session = sessionService.getSession(sid);
	if (!session) {
		res.status(401).json({error: 'Invalid session'});
		return;
	}

	const now = Date.now();
	const options = configService.getOptions();
	const sessionTimeoutMs = options.sessionTimeoutMinutes * 60 * 1000;
	if (now - session.lastActive > sessionTimeoutMs) {
		sessionService.deleteSession(sid);
		res.clearCookie(SHARED_CONSTANTS.COOKIE_NAME);
		res.status(401).json({error: 'Session timed out'});
		return;
	}

	sessionService.updateActivity(sid);
	// WHY: Express Request doesn't include custom session/sid properties; narrowing to AuthRequest.
	const authReq = req as AuthRequest;
	authReq.session = session;
	authReq.sid = sid;
	next();
};
