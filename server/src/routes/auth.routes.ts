import express, {type Request, type Response} from 'express';
import {z} from 'zod';
import {LoginSchema, SHARED_CONSTANTS} from '@shared/logic';
import {configService} from '../services/config.service.ts';
import {sessionService} from '../services/session.service.ts';

const router = express.Router();
const CookieSchema = z.record(z.string(), z.string());

router.post('/login', (req: Request, res: Response): void => {
	try {
		const credentials = LoginSchema.parse(req.body);
		const users = configService.getUsers();

		const user = users.find((candidate) => candidate.username === credentials.username && candidate.password === credentials.password);
		if (user) {
			const sid = sessionService.createSession(user.username, user.fullName);

			const isProduction = process.env['NODE_ENV'] === 'production';
			res.cookie(SHARED_CONSTANTS.COOKIE_NAME, sid, {
				httpOnly: true,
				secure: isProduction,
				/* v8 ignore next */
				sameSite: isProduction ? 'strict' : 'lax',
			});

			res.json({
				username: user.username,
				fullName: user.fullName,
			});
			return;
		}

		res.status(401).json({error: 'Invalid credentials'});
	} catch {
		res.status(400).json({error: 'Bad request'});
	}
});

router.post('/logout', (req: Request, res: Response): void => {
	const cookies = CookieSchema.parse(req.cookies);
	const sid = cookies[SHARED_CONSTANTS.COOKIE_NAME];
	if (sid !== undefined) {
		sessionService.deleteSession(sid);
	}
	res.clearCookie(SHARED_CONSTANTS.COOKIE_NAME);
	res.json({status: 'ok'});
});

export const authRoutes = router;
