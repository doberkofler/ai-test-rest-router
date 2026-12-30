import {createContext, useContext, useMemo, type FC, type ReactNode} from 'react';
import {ThemeProvider as MuiThemeProvider, createTheme, CssBaseline, useMediaQuery} from '@mui/material';
import {useTheme} from '../hooks/use-theme.ts';

type ThemeContextType = {
	theme: 'light' | 'dark' | 'system';
	setTheme: (theme: 'light' | 'dark' | 'system') => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

type ThemeProviderProps = {
	/** Children to be rendered. */
	children: ReactNode;
};

/**
 * Provides theme state and actions with MUI integration.
 * @param props - Component props.
 * @param props.children - Children to be rendered.
 * @returns React component.
 */
export const ThemeProvider: FC<ThemeProviderProps> = ({children}) => {
	const {theme, setTheme} = useTheme();
	const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');

	const muiTheme = useMemo(() => {
		const mode = theme === 'system' ? (prefersDarkMode ? 'dark' : 'light') : theme;
		return createTheme({
			palette: {
				mode,
			},
			// Compact density settings
			spacing: 4,
			components: {
				MuiButton: {
					defaultProps: {
						size: 'small',
					},
				},
				MuiTextField: {
					defaultProps: {
						size: 'small',
					},
				},
				MuiFormControl: {
					defaultProps: {
						size: 'small',
					},
				},
				MuiList: {
					defaultProps: {
						dense: true,
					},
				},
				MuiTable: {
					defaultProps: {
						size: 'small',
					},
				},
			},
		});
	}, [theme, prefersDarkMode]);

	const contextValue = useMemo(() => ({theme, setTheme}), [theme, setTheme]);

	return (
		<ThemeContext.Provider value={contextValue}>
			<MuiThemeProvider theme={muiTheme}>
				<CssBaseline />
				{children}
			</MuiThemeProvider>
		</ThemeContext.Provider>
	);
};

/**
 * Hook to access the current theme context.
 * @returns The theme context.
 */
export const useThemeContext = (): ThemeContextType => {
	const context = useContext(ThemeContext);
	/* v8 ignore start */
	// WHY: Defensive type guard for context usage; technically unreachable if used correctly within the application tree.
	if (context === undefined) {
		throw new Error('useThemeContext must be used within a ThemeProvider');
	}
	/* v8 ignore stop */
	return context;
};
