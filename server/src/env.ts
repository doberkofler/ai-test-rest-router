import {z} from 'zod';
import {ServerEnvironmentSchema} from '@shared/logic';

/**
 * Validates and exports environment variables.
 */
const result = ServerEnvironmentSchema.safeParse(process.env);

if (!result.success) {
	const error = `❌ Invalid environment variables: ${JSON.stringify(z.treeifyError(result.error))}`;
	console.error(error);
	throw new Error(error);
}

export const env = result.data;
