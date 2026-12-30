import {readFile, writeFile} from 'node:fs/promises';
import {z} from 'zod';
import {OptionsSchema, UserSchema, type Options, type User} from '@shared/logic';

const PackageVersionSchema = z.object({version: z.string()});

/**
 * Service for managing application configuration and user data.
 */
class ConfigService {
	private options: Options = {sessionTimeoutMinutes: 60};
	private users: User[] = [];

	/**
	 * Exposed for testing to allow branch coverage without ESM mocking issues.
	 * @param path - URL to read.
	 * @returns File content.
	 */
	public async readLocalFile(path: URL | string): Promise<string> {
		const content = await readFile(path, 'utf8');
		return content;
	}

	/**
	 * Loads configuration from JSON files.
	 */
	public async loadConfig(): Promise<void> {
		try {
			const optionsData = await this.readLocalFile(new URL('../../data/options.json', import.meta.url));
			this.options = OptionsSchema.parse(JSON.parse(optionsData));

			const usersData = await this.readLocalFile(new URL('../../data/users.json', import.meta.url));
			this.users = UserSchema.array().parse(JSON.parse(usersData));
		} catch (error) {
			// WHY: Log failure to load persistent data; suppressed in tests to avoid clutter.
			/* v8 ignore start */
			if (process.env['NODE_ENV'] !== 'test') {
				console.error('Failed to load configuration', error);
			}
			/* v8 ignore stop */
			throw error;
		}
	}

	/**
	 * Gets current options.
	 * @returns Current options.
	 */
	public getOptions(): Options {
		return this.options;
	}

	/**
	 * Updates and persists options.
	 * @param newOptions - New options to save.
	 */
	public async updateOptions(newOptions: Options): Promise<void> {
		this.options = OptionsSchema.parse(newOptions);
		await writeFile(new URL('../../data/options.json', import.meta.url), `${JSON.stringify(this.options, null, '\t')}\n`, 'utf8');
	}

	/**
	 * Gets all users.
	 * @returns List of users.
	 */
	public getUsers(): User[] {
		return this.users;
	}

	/**
	 * Loads express version from node_modules.
	 * @param path - URL to package.json.
	 * @returns Version string.
	 */
	public async getExpressVersion(path: URL): Promise<string> {
		try {
			const data = await this.readLocalFile(path);
			const pkg = PackageVersionSchema.parse(JSON.parse(data));
			return pkg.version;
		} catch {
			return 'unknown';
		}
	}
}

export const configService = new ConfigService();
export default configService;
