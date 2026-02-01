/* eslint-disable @typescript-eslint/unbound-method */
import {describe, it, expect, vi, beforeEach} from 'vitest';
import {render, screen, fireEvent, act} from '@testing-library/react';
import {SettingsPage} from './settings-page.tsx';
import {TestWrapper} from '@client/test/test-wrapper.tsx';
import {MemoryRouter} from 'react-router-dom';
import {apiClient} from '@client/services/api-client.ts';

// Mock apiClient
vi.mock('@client/services/api-client.ts', () => ({
	apiClient: {
		get: vi.fn(),
		post: vi.fn(),
	},
}));

describe('SettingsPage', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('renders settings and handles theme change', async () => {
		const spyGet = vi.mocked(apiClient.get);
		spyGet.mockResolvedValue({sessionTimeoutMinutes: 60});

		render(
			<TestWrapper>
				<MemoryRouter>
					<SettingsPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		// Component should show content after fetch
		const appearanceText = await screen.findByText(/appearance/i, {}, {timeout: 5000});
		expect(appearanceText).toBeInTheDocument();

		const darkBtn = screen.getByLabelText(/dark theme/i);
		await act(async () => {
			fireEvent.click(darkBtn);
		});

		expect(darkBtn).toBeInTheDocument();
	});

	it('renders error state', async () => {
		const spyGet = vi.mocked(apiClient.get);
		spyGet.mockRejectedValue(new Error('Failed to fetch'));

		render(
			<TestWrapper>
				<MemoryRouter>
					<SettingsPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		// Component should show error when query fails
		expect(await screen.findByText(/error loading options/i, {}, {timeout: 5000})).toBeInTheDocument();
	});

	it('validates timeout input locally', async () => {
		const spyGet = vi.mocked(apiClient.get);
		spyGet.mockResolvedValue({sessionTimeoutMinutes: 60});

		render(
			<TestWrapper>
				<MemoryRouter>
					<SettingsPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await screen.findByLabelText(/session timeout/i, {}, {timeout: 5000});

		const input = screen.getByLabelText(/session timeout/i) as HTMLInputElement;
		const submitBtn = screen.getByRole('button', {name: /save settings/i});

		await act(async () => {
			fireEvent.change(input, {target: {value: '2000'}});
			fireEvent.click(submitBtn);
		});

		expect(screen.getByText(/timeout must be between 1 and 1440 minutes/i)).toBeInTheDocument();
	});

	it('handles successful settings update', async () => {
		const spyGet = vi.mocked(apiClient.get);
		spyGet.mockResolvedValue({sessionTimeoutMinutes: 60});
		const spyPost = vi.mocked(apiClient.post);
		spyPost.mockResolvedValue({sessionTimeoutMinutes: 120});

		render(
			<TestWrapper>
				<MemoryRouter>
					<SettingsPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await screen.findByLabelText(/session timeout/i, {}, {timeout: 5000});

		const input = screen.getByLabelText(/session timeout/i);
		const submitBtn = screen.getByRole('button', {name: /save settings/i});

		await act(async () => {
			fireEvent.change(input, {target: {value: '120'}});
			fireEvent.click(submitBtn);
		});

		expect(await screen.findByText(/settings updated successfully/i, {}, {timeout: 5000})).toBeInTheDocument();
	});

	it('handles update failure', async () => {
		const spyGet = vi.mocked(apiClient.get);
		spyGet.mockResolvedValue({sessionTimeoutMinutes: 60});
		const spyPost = vi.mocked(apiClient.post);
		spyPost.mockRejectedValue(new Error('Update failed'));

		render(
			<TestWrapper>
				<MemoryRouter>
					<SettingsPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await screen.findByRole('button', {name: /save settings/i}, {timeout: 5000});

		const updateBtn = screen.getByRole('button', {name: /save settings/i});
		await act(async () => {
			fireEvent.click(updateBtn);
		});

		expect(await screen.findByText(/update failed/i, {}, {timeout: 5000})).toBeInTheDocument();
	});

	it('dismisses messages', async () => {
		const spyGet = vi.mocked(apiClient.get);
		spyGet.mockResolvedValue({sessionTimeoutMinutes: 60});
		const spyPost = vi.mocked(apiClient.post);
		spyPost.mockResolvedValue({sessionTimeoutMinutes: 60});

		render(
			<TestWrapper>
				<MemoryRouter>
					<SettingsPage />
				</MemoryRouter>
			</TestWrapper>,
		);

		await screen.findByRole('button', {name: /save settings/i}, {timeout: 5000});

		const updateBtn = screen.getByRole('button', {name: /save settings/i});
		await act(async () => {
			fireEvent.click(updateBtn);
		});

		expect(await screen.findByText(/settings updated successfully/i, {}, {timeout: 5000})).toBeInTheDocument();

		const closeBtn = screen.getByLabelText('Close');
		await act(async () => {
			fireEvent.click(closeBtn);
		});

		expect(screen.queryByText(/settings updated successfully/i)).not.toBeInTheDocument();
	});
});
