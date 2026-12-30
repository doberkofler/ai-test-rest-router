import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import {ErrorBoundary} from './error-boundary.tsx';

describe('ErrorBoundary', () => {
	it('renders children when no error occurs', () => {
		render(
			<ErrorBoundary>
				<div>Safe Component</div>
			</ErrorBoundary>,
		);
		expect(screen.getByText('Safe Component')).toBeInTheDocument();
	});

	it('renders fallback UI when a child throws', () => {
		const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		const Broken = (): null => {
			throw new Error('Boom');
		};
		render(
			<ErrorBoundary>
				<Broken />
			</ErrorBoundary>,
		);
		expect(screen.getByText('Something went wrong')).toBeInTheDocument();
		consoleSpy.mockRestore();
	});

	it('logic remains safe', () => {
		// Verify ErrorBoundary handles logic correctly
		const boundary = new ErrorBoundary({children: null});
		expect(boundary.state.hasError).toBe(false);
	});
});
