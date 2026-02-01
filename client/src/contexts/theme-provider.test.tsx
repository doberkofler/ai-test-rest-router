import {describe, it, expect, vi} from 'vitest';
import {renderHook} from '@testing-library/react';
import {useThemeContext, ThemeProvider} from './theme-provider.tsx';
import {useMediaQuery} from '@mui/material';
import type {ReactNode} from 'react';

vi.mock('@mui/material', async () => {
	const actual = await vi.importActual('@mui/material');
	return {
		...actual,
		useMediaQuery: vi.fn(),
	};
});

describe('ThemeProvider', () => {
	const wrapper = ({children}: {children: ReactNode}) => <ThemeProvider>{children}</ThemeProvider>;

	it('should use system light theme when theme is system and prefers light', () => {
		vi.mocked(useMediaQuery).mockReturnValue(false); // prefers light

		const {result} = renderHook(() => useThemeContext(), {
			wrapper,
		});

		expect(result.current.theme).toBe('system');
	});
});
