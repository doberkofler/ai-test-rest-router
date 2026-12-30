import React, {useState} from 'react';
import {NavLink, Outlet, useNavigate, useLocation} from 'react-router-dom';
import {
	Box,
	Drawer,
	AppBar,
	Toolbar,
	List,
	Typography,
	Divider,
	IconButton,
	ListItem,
	ListItemButton,
	ListItemIcon,
	ListItemText,
	Tooltip,
	type Theme,
} from '@mui/material';
import {
	Menu as MenuIcon,
	ChevronLeft as ChevronLeftIcon,
	Home as HomeIcon,
	Info as InfoIcon,
	Settings as SettingsIcon,
	Logout as LogoutIcon,
	Brightness4 as Brightness4Icon,
	Brightness7 as Brightness7Icon,
} from '@mui/icons-material';
import {useAuth} from '../contexts/auth-context.ts';
import {useThemeContext} from '../contexts/theme-provider.tsx';
import {apiClient} from '../services/api-client.ts';

const drawerWidth = '240px';

/**
 * Main application layout with MUI sidebar navigation and logout.
 * @returns React component.
 */
export const MainLayout: React.FC = () => {
	const {logout} = useAuth();
	const {theme, setTheme} = useThemeContext();
	const navigate = useNavigate();
	const location = useLocation();
	const [open, setOpen] = useState(true);

	const handleLogout = async (): Promise<void> => {
		try {
			await apiClient.post('/auth/logout');
		} catch (error: unknown) {
			// WHY: Suppress logging in tests to avoid cluttering test output with expected failures.
			/* v8 ignore start */
			if (import.meta.env.MODE !== 'test') {
				console.error('Logout failed', error);
			}
			/* v8 ignore stop */
		}
		logout();
		await navigate('/login');
	};

	const toggleTheme = (): void => {
		const nextTheme = theme === 'dark' ? 'light' : 'dark';
		setTheme(nextTheme);
	};

	const toggleDrawer = (): void => {
		setOpen(!open);
	};

	const menuItems = [
		{text: 'Home', icon: <HomeIcon />, path: '/'},
		{text: 'About', icon: <InfoIcon />, path: '/about'},
		{text: 'Settings', icon: <SettingsIcon />, path: '/settings'},
	];

	const getPageTitle = (): string => {
		const current = menuItems.find((item) => item.path === location.pathname);
		// WHY: Defensive fallback if route is not in menuItems; usually 'App' or specific route title.
		/* v8 ignore next */
		return current?.text ?? 'App';
	};

	return (
		<Box sx={{display: 'flex'}}>
			<AppBar
				position="fixed"
				sx={{
					zIndex: (muiTheme: Theme): number => muiTheme.zIndex.drawer + 1,
					transition: (muiTheme: Theme): string =>
						muiTheme.transitions.create(['width', 'margin'], {
							easing: muiTheme.transitions.easing.sharp,
							duration: muiTheme.transitions.duration.leavingScreen,
						}),
					...(open && {
						marginLeft: drawerWidth,
						width: `calc(100% - ${drawerWidth})`,
						transition: (muiTheme: Theme): string =>
							muiTheme.transitions.create(['width', 'margin'], {
								easing: muiTheme.transitions.easing.sharp,
								duration: muiTheme.transitions.duration.enteringScreen,
							}),
					}),
				}}
			>
				<Toolbar variant="dense">
					<IconButton color="inherit" aria-label="open drawer" onClick={toggleDrawer} edge="start" sx={{marginRight: 2}}>
						{open ? <ChevronLeftIcon /> : <MenuIcon />}
					</IconButton>
					<Typography variant="h6" noWrap component="div" sx={{flexGrow: 1}}>
						{getPageTitle()}
					</Typography>
					<Tooltip title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
						<IconButton color="inherit" onClick={toggleTheme}>
							{theme === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
						</IconButton>
					</Tooltip>
					<Tooltip title="Logout">
						<IconButton
							color="inherit"
							onClick={(): void => {
								void handleLogout();
							}}
						>
							<LogoutIcon />
						</IconButton>
					</Tooltip>
				</Toolbar>
			</AppBar>
			<Drawer
				variant="permanent"
				open={open}
				sx={{
					width: open ? drawerWidth : (muiTheme: Theme): string => muiTheme.spacing(14),
					flexShrink: 0,
					whiteSpace: 'nowrap',
					boxSizing: 'border-box',
					'& .MuiDrawer-paper': {
						width: open ? drawerWidth : (muiTheme: Theme): string => muiTheme.spacing(14),
						transition: (muiTheme: Theme): string =>
							muiTheme.transitions.create('width', {
								easing: muiTheme.transitions.easing.sharp,
								duration: open ? muiTheme.transitions.duration.enteringScreen : muiTheme.transitions.duration.leavingScreen,
							}),
						overflowX: 'hidden',
					},
				}}
			>
				<Toolbar variant="dense" />
				<Box sx={{overflow: 'auto'}}>
					<List>
						{menuItems.map((item) => (
							<ListItem key={item.text} disablePadding sx={{display: 'block'}}>
								<ListItemButton
									component={NavLink}
									to={item.path}
									sx={{
										minHeight: 48,
										justifyContent: open ? 'initial' : 'center',
										px: 2.5,
										'&.active': {
											bgcolor: 'action.selected',
											'& .MuiListItemIcon-root': {
												color: 'primary.main',
											},
											'& .MuiListItemText-primary': {
												color: 'primary.main',
												fontWeight: 'bold',
											},
										},
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 3 : 'auto',
											justifyContent: 'center',
										}}
									>
										{item.icon}
									</ListItemIcon>
									<ListItemText primary={item.text} sx={{opacity: open ? 1 : 0}} />
								</ListItemButton>
							</ListItem>
						))}
					</List>
					<Divider />
				</Box>
			</Drawer>
			<Box component="main" sx={{flexGrow: 1, p: 3}}>
				<Toolbar variant="dense" />
				<Outlet />
			</Box>
		</Box>
	);
};
