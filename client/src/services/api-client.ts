import {z} from 'zod';
import {env} from '../env.ts';
import {SHARED_CONSTANTS} from '@shared/logic';

const API_BASE_URL = `${env.VITE_API_URL}${SHARED_CONSTANTS.API_BASE}`;
const ErrorPayloadSchema = z.object({error: z.string().optional()});

/**
 * Standard API error structure.
 */
export class ApiError extends Error {
	public readonly status: number;

	public constructor(status: number, message: string) {
		super(message);
		this.name = 'ApiError';
		this.status = status;
	}
}

const isZodType = <T>(value: z.ZodType<T> | RequestInit): value is z.ZodType<T> =>
	'parse' in value && typeof value.parse === 'function' && 'safeParse' in value;

const requestHeaders = (options: RequestInit): Headers => {
	const headers = new Headers(options.headers);
	if (!headers.has('Content-Type')) {
		headers.set('Content-Type', 'application/json');
	}
	return headers;
};

const fetchResponse = async (url: string, options: RequestInit): Promise<Response> => {
	try {
		return await fetch(url, options);
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : 'Network error';

		// WHY: Suppress verbose logging in tests to avoid cluttering test output with expected failures.
		/* v8 ignore start */
		if (import.meta.env.MODE !== 'test') {
			console.error(`API Request Failed: ${options.method ?? 'GET'} ${url}`, {
				error,
				message,
				cause: error instanceof Error ? error.cause : undefined,
			});
		}
		/* v8 ignore stop */

		// Provide more specific feedback for common failure modes
		if (message.includes('Failed to fetch')) {
			throw new ApiError(0, 'Network error: Connection refused or CORS block. Check if server is running on port 3000.');
		}
		throw new ApiError(0, message);
	}
};

const readErrorMessage = async (response: Response): Promise<string> => {
	const fallback = `HTTP error! status: ${String(response.status)}`;
	try {
		// clone() might not exist in all mock environments
		const res = typeof response.clone === 'function' ? response.clone() : response;
		const payload: unknown = await res.json();
		const parsed = ErrorPayloadSchema.safeParse(payload);
		if (parsed.success && parsed.data.error !== undefined && parsed.data.error !== '') {
			return parsed.data.error;
		}
		return fallback;
	} catch {
		// WHY: Defensive catch for malformed error responses from server.
		/* v8 ignore next 2 */
		// Ignore parse errors on error responses
		return fallback;
	}
};

async function readResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T | undefined>;
async function readResponse(response: Response): Promise<unknown>;
async function readResponse<T>(response: Response, schema?: z.ZodType<T>): Promise<unknown> {
	if (!response.ok) {
		throw new ApiError(response.status, await readErrorMessage(response));
	}
	if (response.status === 204) {
		// WHY: Standard HTTP 204 response has no body.
		/* v8 ignore next */
		return undefined;
	}
	const data: unknown = await response.json();
	return schema === undefined ? data : schema.parse(data);
}

const request = async <T>(path: string, options: RequestInit, schema: z.ZodType<T>): Promise<T | undefined> => {
	const url = `${API_BASE_URL}${path}`;
	const response = await fetchResponse(url, {...options, headers: requestHeaders(options), credentials: 'include'});
	return readResponse(response, schema);
};

const requestRaw = async (path: string, options: RequestInit = {}): Promise<unknown> => {
	const url = `${API_BASE_URL}${path}`;
	const response = await fetchResponse(url, {...options, headers: requestHeaders(options), credentials: 'include'});
	return readResponse(response);
};

// Overloads keep schema-validated responses typed while raw requests stay unknown.
function apiRequest<T>(path: string, options: RequestInit, schema: z.ZodType<T>): Promise<T | undefined>;
function apiRequest(path: string, options?: RequestInit): Promise<unknown>;
async function apiRequest<T>(path: string, options: RequestInit = {}, schema?: z.ZodType<T>): Promise<unknown> {
	const result = schema === undefined ? await requestRaw(path, options) : await request(path, options, schema);
	return result;
}

function apiGet<T>(path: string, schema: z.ZodType<T>, options?: RequestInit): Promise<T | undefined>;
function apiGet(path: string, options?: RequestInit): Promise<unknown>;
async function apiGet<T>(path: string, schemaOrOptions?: z.ZodType<T> | RequestInit, options?: RequestInit): Promise<unknown> {
	if (schemaOrOptions !== undefined && isZodType(schemaOrOptions)) {
		const result = await request(path, {...options, method: 'GET'}, schemaOrOptions);
		return result;
	}
	const requestOptions: RequestInit | undefined = schemaOrOptions;
	const result = await requestRaw(path, {...requestOptions, method: 'GET'});
	return result;
}

function apiPost<T>(path: string, body: unknown, schema: z.ZodType<T>, options?: RequestInit): Promise<T | undefined>;
function apiPost(path: string, body?: unknown, options?: RequestInit): Promise<unknown>;
async function apiPost<T>(path: string, body?: unknown, schemaOrOptions?: z.ZodType<T> | RequestInit, options?: RequestInit): Promise<unknown> {
	if (schemaOrOptions !== undefined && isZodType(schemaOrOptions)) {
		const result = await request(
			path,
			{
				...options,
				method: 'POST',
				body: body !== undefined ? JSON.stringify(body) : undefined,
			},
			schemaOrOptions,
		);
		return result;
	}
	const requestOptions: RequestInit | undefined = schemaOrOptions;
	const result = await requestRaw(path, {
		...requestOptions,
		method: 'POST',
		body: body !== undefined ? JSON.stringify(body) : undefined,
	});
	return result;
}

type ApiClient = {
	request: typeof apiRequest;
	get: typeof apiGet;
	post: typeof apiPost;
};

/**
 * Centralized, type-safe API client.
 */
export const apiClient: ApiClient = {
	request: apiRequest,
	get: apiGet,
	post: apiPost,
};
