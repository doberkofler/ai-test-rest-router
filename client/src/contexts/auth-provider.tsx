import {type FC, type ReactNode, useCallback, useMemo, useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {AuthContext, type UserState} from './auth-context.ts';
import {UserSchema} from '@shared/logic';

const UserStateSchema = UserSchema.nullable();

type AuthProviderProps = {
	/** Children to be rendered. */
	children: ReactNode;
};

/**
 * Provides authentication state and actions.
 * @param props - Component props.
 * @param props.children - Children to be rendered.
 * @returns React component.
 */
export const AuthProvider: FC<AuthProviderProps> = ({children}) => {
	const [user, setUser] = useState<UserState>(() => {
		const saved = localStorage.getItem('auth_user');
		if (saved !== null && saved !== '') {
			try {
				const parsed = UserStateSchema.parse(JSON.parse(saved));
				return parsed;
			} catch {
				// handled by null
			}
		}
		return null;
	});

	const queryClient = useQueryClient();

	const login = useCallback((userData: UserState): void => {
		setUser(userData);
		localStorage.setItem('auth_user', JSON.stringify(userData));
	}, []);

	const logout = useCallback((): void => {
		setUser(null);
		localStorage.removeItem('auth_user');
		queryClient.clear();
	}, [queryClient]);

	const isAuthenticated = user !== null;
	const contextValue = useMemo(() => ({user, isAuthenticated, login, logout}), [user, isAuthenticated, login, logout]);

	return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};
