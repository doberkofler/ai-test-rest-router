import React, {useEffect, useState, type ReactNode} from 'react';
import {useQuery} from '@tanstack/react-query';
import {ServerInfoSchema, type ServerInfo} from '@shared/logic';
import {Typography, Box, Paper, List, ListItem, ListItemText, Divider, Alert, CircularProgress} from '@mui/material';
import {apiClient} from '../services/api-client.ts';

/**
 * Fetches server information using the centralized ApiClient.
 * @returns Server information.
 */
const fetchServerInfo = async (): Promise<ServerInfo | undefined> => {
	const info = await apiClient.get('/info', ServerInfoSchema);
	return info;
};

/**
 * Formats a date string into a user-friendly locale string.
 * @param date - Date string or number.
 * @returns Formatted date string.
 */
const formatDate = (date: string | number): string => new Date(date).toLocaleString();

const renderServerInfo = (isLoading: boolean, hasError: boolean, serverInfo: ServerInfo | undefined): ReactNode => {
	if (isLoading) {
		return (
			<Box sx={{display: 'flex', justifyContent: 'center', p: 2}}>
				<CircularProgress size={24} />
			</Box>
		);
	}
	if (hasError) {
		return <Alert severity="error">Failed to load server information</Alert>;
	}
	if (serverInfo !== undefined) {
		return (
			<List dense>
				<ListItem>
					<ListItemText primary="Start Timestamp" secondary={formatDate(serverInfo.startTimestamp)} />
				</ListItem>
				<ListItem>
					<ListItemText primary="Current Time" secondary={formatDate(serverInfo.serverTime)} />
				</ListItem>
				<ListItem>
					<ListItemText primary="Node Version" secondary={serverInfo.nodeVersion} />
				</ListItem>
				<ListItem>
					<ListItemText primary="Express Version" secondary={serverInfo.expressVersion} />
				</ListItem>
			</List>
		);
	}
	// WHY: Defensive fallback while server info is unavailable outside loading and error states.
	/* v8 ignore next */
	return null;
};

const renderSessionInfo = (isLoading: boolean, serverInfo: ServerInfo | undefined): ReactNode => {
	if (isLoading) {
		return (
			<Box sx={{display: 'flex', justifyContent: 'center', p: 2}}>
				<CircularProgress size={24} />
			</Box>
		);
	}
	if (serverInfo?.user) {
		return (
			<List dense>
				<ListItem>
					<ListItemText primary="User Code" secondary={serverInfo.user.username} />
				</ListItem>
				<ListItem>
					<ListItemText primary="Full Name" secondary={serverInfo.user.fullName} />
				</ListItem>
				<ListItem>
					<ListItemText primary="Session Created" secondary={formatDate(serverInfo.user.loginTimestamp)} />
				</ListItem>
			</List>
		);
	}
	return (
		<Box sx={{p: 2}}>
			<Typography variant="body2" color="text.secondary">
				Not authenticated
			</Typography>
		</Box>
	);
};

/**
 * About page component displaying system and version information using MUI.
 * @returns React component.
 */
export const AboutPage: React.FC = () => {
	const [clientTime, setClientTime] = useState<string>(() => new Date().toISOString());

	const {
		data: serverInfo,
		error,
		isLoading,
	} = useQuery({
		queryKey: ['serverInfo'],
		queryFn: fetchServerInfo,
		refetchInterval: 60_000,
	});

	useEffect(() => {
		const timer = setInterval(() => {
			setClientTime(new Date().toISOString());
		}, 1000);
		return (): void => {
			clearInterval(timer);
		};
	}, []);

	const hasError = error !== null;

	return (
		<Box>
			<Typography variant="h4" gutterBottom>
				About
			</Typography>

			{error instanceof Error && (
				<Alert severity="error" sx={{mb: 3}}>
					{error.message}
				</Alert>
			)}

			<Box sx={{display: 'flex', flexWrap: 'wrap', gap: 3}}>
				<Paper sx={{p: 2, flex: '1 1 300px'}}>
					<Typography variant="h6" gutterBottom>
						Client Information
					</Typography>
					<Divider />
					<List dense>
						<ListItem>
							<ListItemText primary="Build Timestamp" secondary={formatDate(__BUILD_TIMESTAMP__)} />
						</ListItem>
						<ListItem>
							<ListItemText primary="Current Time" secondary={formatDate(clientTime)} />
						</ListItem>
						<ListItem>
							<ListItemText primary="React Version" secondary={React.version} />
						</ListItem>
					</List>
				</Paper>

				<Paper sx={{p: 2, flex: '1 1 300px'}}>
					<Typography variant="h6" gutterBottom>
						Server Information
					</Typography>
					<Divider />
					{renderServerInfo(isLoading, hasError, serverInfo)}
				</Paper>

				<Paper sx={{p: 2, flex: '1 1 300px'}}>
					<Typography variant="h6" gutterBottom>
						Session Information
					</Typography>
					<Divider />
					{renderSessionInfo(isLoading, serverInfo)}
				</Paper>
			</Box>
		</Box>
	);
};
