import {z} from 'zod';
import {ClientEnvironmentSchema} from '@shared/logic';

/**
 * Validates and exports client-side environment variables.
 * In Vite, these must be prefixed with VITE_.
 */
const result = ClientEnvironmentSchema.safeParse(import.meta.env);

// WHY: Schema validation for environment variables; fails early in development if misconfigured.
/* v8 ignore start */
if (!result.success) {
	console.error('❌ Invalid client environment variables:', z.treeifyError(result.error));
}
/* v8 ignore stop */

// WHY: Defensive fallback if environment variables are completely missing or invalid.
/* v8 ignore next */
export const env = result.data ?? ClientEnvironmentSchema.parse({});
