import {type FC, type SubmitEvent, useState} from 'react';
import {useAuth} from '../contexts/auth-context.ts';
import {useThemeContext} from '../contexts/theme-provider.tsx';
import {useNavigate, useLocation} from 'react-router-dom';
import {Box, Button, Card, CardContent, TextField, Typography, Alert, IconButton, Tooltip} from '@mui/material';
import {Brightness4 as Brightness4Icon, Brightness7 as Brightness7Icon} from '@mui/icons-material';
import {z} from 'zod';
import {apiClient} from '../services/api-client.ts';

const LoginResponseSchema = z.object({
	username: z.string(),
	fullName: z.string(),
});

const LoginLocationStateSchema = z.object({
	from: z.object({pathname: z.string()}).optional(),
});

/**
 * Login page component with MUI styling.
 * @returns React component.
 */
export const LoginPage: FC = () => {
	const [username, setUsername] = useState('admin');
	const [password, setPassword] = useState('secret');
	const [error, setError] = useState<string | null>(null);
	const {login} = useAuth();
	const {theme, setTheme} = useThemeContext();
	const navigate = useNavigate();
	const location = useLocation();

	const parsedState = LoginLocationStateSchema.safeParse(location.state);
	const from = parsedState.success ? (parsedState.data.from?.pathname ?? '/') : '/';

	const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
		event.preventDefault();
		setError(null);

		try {
			const user = await apiClient.post('/auth/login', {username, password}, LoginResponseSchema);
			if (user !== undefined) {
				login(user);
				await navigate(from, {replace: true});
			}
		} catch (error_: unknown) {
			if (error_ instanceof Error) {
				setError(error_.message);
			} else {
				// WHY: Defensive catch-all for non-standard error objects.
				/* v8 ignore next 2 */
				setError('Unknown error');
			}
		}
	};

	const toggleTheme = (): void => {
		const nextTheme = theme === 'dark' ? 'light' : 'dark';
		setTheme(nextTheme);
	};

	const submitForm = (event: SubmitEvent<HTMLFormElement>): void => {
		void handleSubmit(event);
	};

	return (
		<Box
			sx={{
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				height: '100vh',
				bgcolor: 'background.default',
			}}
		>
			<Tooltip title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
				<IconButton onClick={toggleTheme} sx={{position: 'absolute', top: 8, right: 8}} color="inherit">
					{theme === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
				</IconButton>
			</Tooltip>
			<Card component="form" onSubmit={submitForm} sx={{minWidth: 320, p: 2}}>
				<CardContent>
					<Typography variant="h5" component="h2" gutterBottom align="center">
						Login
					</Typography>
					{error !== null && (
						<Alert severity="error" sx={{mb: 2}}>
							{error}
						</Alert>
					)}
					<TextField
						fullWidth
						label="Username"
						id="username"
						value={username}
						onChange={(e) => {
							setUsername(e.target.value);
						}}
						margin="normal"
						required
					/>
					<TextField
						fullWidth
						label="Password"
						id="password"
						type="password"
						value={password}
						onChange={(e) => {
							setPassword(e.target.value);
						}}
						margin="normal"
						required
					/>
					<Button type="submit" fullWidth variant="contained" sx={{mt: 3}}>
						Sign In
					</Button>
				</CardContent>
			</Card>
		</Box>
	);
};
