import express, {type Request, type Response} from 'express';
import {z} from 'zod';
import {OptionsSchema} from '@shared/logic';
import {configService} from '../services/config.service.ts';
import {authGuard, type AuthRequest} from '../middleware/auth.middleware.ts';

const router = express.Router();

// Apply authGuard to all routes in this router
router.use(authGuard);

router.get('/info', (req: AuthRequest, res: Response): void => {
	const {session} = req;
	const startTimestamp = z.string().parse(req.app.get('START_TIMESTAMP'));
	const expressVersion = z.string().parse(req.app.get('EXPRESS_VERSION'));

	res.json({
		startTimestamp,
		serverTime: new Date().toISOString(),
		nodeVersion: process.version,
		expressVersion,
		user: {
			username: session?.username ?? '',
			fullName: session?.fullName ?? '',
			loginTimestamp: session?.loginTimestamp ?? '',
		},
	});
});

router.get('/options', (_req: Request, res: Response): void => {
	res.json(configService.getOptions());
});

const updateOptions = async (req: Request, res: Response): Promise<void> => {
	try {
		const newOptions = OptionsSchema.parse(req.body);
		await configService.updateOptions(newOptions);
		res.json(newOptions);
	} catch {
		res.status(400).json({error: 'Bad request'});
	}
};

router.post('/options', (req: Request, res: Response): void => {
	void updateOptions(req, res);
});

export const apiRoutes = router;
