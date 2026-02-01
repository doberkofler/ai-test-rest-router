import '@testing-library/jest-dom';
import {beforeEach, vi} from 'vitest';

beforeEach(() => {
	localStorage.clear();
	sessionStorage.clear();
	vi.restoreAllMocks();
	document.documentElement.className = '';
});
