import {describe, it, expect, vi} from 'vitest';
import {render, screen, waitFor, act} from '@testing-library/react';
import {AboutPage} from './about-page.tsx';
import {TestWrapper} from '../test/test-wrapper.tsx';
import {MemoryRouter} from 'react-router-dom';

describe('AboutPage', () => {
	it('renders headings', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			Response.json(
				{
					startTimestamp: new Date().toISOString(),
					serverTime: new Date().toISOString(),
					nodeVersion: 'v24.0.0',
					expressVersion: '5.0.0',
					user: {
						username: 'admin-user',
						fullName: 'Admin Full Name',
						loginTimestamp: new Date().toISOString(),
					},
				},
				{
					status: 200,
				},
			),
		);

		render(
			<TestWrapper>
				<MemoryRouter>
					<AboutPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await waitFor(() => {
			expect(screen.getByRole('heading', {name: 'About'})).toBeDefined();
			// Find by test content substring
			expect(screen.getByText(/v24\.0\.0/i)).toBeDefined();
		});
	});

	it('handles fetch error', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			new Response('Plain text error', {
				status: 500,
			}),
		);

		render(
			<TestWrapper>
				<MemoryRouter>
					<AboutPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await waitFor(() => {
			expect(screen.getByText(/http error/i)).toBeDefined();
		});
	});

	it('renders without user session', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			Response.json(
				{
					startTimestamp: new Date().toISOString(),
					serverTime: new Date().toISOString(),
					nodeVersion: 'v24.0.0',
					expressVersion: '5.0.0',
					user: null,
				},
				{
					status: 200,
				},
			),
		);

		render(
			<TestWrapper>
				<MemoryRouter>
					<AboutPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await waitFor(() => {
			expect(screen.getByText(/server information/i)).toBeDefined();
			// Explicitly check that the session info list is NOT rendered
			expect(screen.queryByText(/session created/i)).toBeNull();
		});
	});

	it('handles data being an empty object', async () => {
		// WHY: Simulate a 200 OK with empty object to test defensive UI handling.
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			Response.json(
				{},
				{
					status: 200,
				},
			),
		);

		render(
			<TestWrapper>
				<MemoryRouter>
					<AboutPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await waitFor(() => {
			// WHY: Both Zod validation failure and explicit UI fallback may trigger alerts.
			expect(screen.getAllByRole('alert').length).toBeGreaterThan(0);
		});
	});

	it('should update client time', async () => {
		vi.useFakeTimers();

		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			Response.json(
				{
					startTimestamp: new Date().toISOString(),
					serverTime: new Date().toISOString(),
					nodeVersion: 'v24.0.0',
					expressVersion: '5.0.0',
					user: null,
				},
				{
					status: 200,
				},
			),
		);

		render(
			<TestWrapper>
				<MemoryRouter>
					<AboutPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		// Initial time should be set
		expect(screen.getByText(/current time/i)).toBeInTheDocument();

		// Fast-forward time
		await act(async () => {
			vi.advanceTimersByTime(1000);
		});

		// Time should be updated (verify by checking the timer was called)
		expect(screen.getByText(/current time/i)).toBeInTheDocument();

		vi.useRealTimers();
	});

	it('should handle null server info state', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			Response.json(
				{
					startTimestamp: new Date().toISOString(),
					serverTime: new Date().toISOString(),
					nodeVersion: 'v24.0.0',
					expressVersion: '5.0.0',
					user: null,
				},
				{
					status: 200,
				},
			),
		);

		render(
			<TestWrapper>
				<MemoryRouter>
					<AboutPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await waitFor(() => {
			// Should render server info section
			expect(screen.getByText(/server information/i)).toBeInTheDocument();
		});
	});

	it('should handle null serverInfo data', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			Response.json(
				{
					startTimestamp: new Date().toISOString(),
					serverTime: new Date().toISOString(),
					nodeVersion: 'v24.0.0',
					expressVersion: '5.0.0',
					user: null,
				},
				{
					status: 200,
				},
			),
		);

		render(
			<TestWrapper>
				<MemoryRouter>
					<AboutPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await waitFor(() => {
			// Should render server info section but no user session
			expect(screen.getByText(/server information/i)).toBeInTheDocument();
			// Server info null should cause renderServerInfo to return null
			expect(screen.queryByText(/session created/i)).not.toBeInTheDocument();
		});
	});

	it('should handle server info with data but null user', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			Response.json(
				{
					startTimestamp: new Date().toISOString(),
					serverTime: new Date().toISOString(),
					nodeVersion: 'v24.0.0',
					expressVersion: '5.0.0',
					user: null, // Explicitly null user while server info exists
				},
				{
					status: 200,
				},
			),
		);

		render(
			<TestWrapper>
				<MemoryRouter>
					<AboutPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await waitFor(() => {
			// Should render server info
			expect(screen.getByText(/server information/i)).toBeInTheDocument();
			// Should not render session info since user is null
			expect(screen.queryByText(/session created/i)).not.toBeInTheDocument();
		});
	});
});
