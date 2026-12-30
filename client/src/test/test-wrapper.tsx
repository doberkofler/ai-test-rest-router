import React, {type ReactNode} from 'react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {AuthProvider} from '../contexts/auth-provider.tsx';
import {ThemeProvider} from '../contexts/theme-provider.tsx';

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			retry: false,
		},
	},
});

export const TestWrapper: React.FC<{children: ReactNode}> = ({children}) => (
	<ThemeProvider>
		<QueryClientProvider client={queryClient}>
			<AuthProvider>{children}</AuthProvider>
		</QueryClientProvider>
	</ThemeProvider>
);
