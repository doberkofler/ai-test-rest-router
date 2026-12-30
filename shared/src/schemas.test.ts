import {describe, it, expect} from 'vitest';
import {
	UserSchema,
	OptionsSchema,
	LoginSchema,
	ServerInfoSchema,
	ApiErrorSchema,
	HealthResponseSchema,
	ServerEnvironmentSchema,
	ClientEnvironmentSchema,
} from './schemas.ts';

describe('Shared Schemas', () => {
	describe('UserSchema', () => {
		it('should validate valid user', () => {
			const user = {username: 'admin', password: 'password', fullName: 'Administrator'};
			expect(UserSchema.parse(user)).toEqual(user);
		});

		it('should reject invalid user', () => {
			const user = {username: 'admin'};
			expect(() => UserSchema.parse(user)).toThrow();
		});
	});

	describe('OptionsSchema', () => {
		it('should validate valid options', () => {
			const options = {sessionTimeoutMinutes: 60};
			expect(OptionsSchema.parse(options)).toEqual(options);
		});

		it('should reject out of range timeout', () => {
			expect(() => OptionsSchema.parse({sessionTimeoutMinutes: 0})).toThrow();
			expect(() => OptionsSchema.parse({sessionTimeoutMinutes: 1441})).toThrow();
		});
	});

	describe('LoginSchema', () => {
		it('should validate valid login', () => {
			const login = {username: 'admin', password: 'password'};
			expect(LoginSchema.parse(login)).toEqual(login);
		});
	});

	describe('ServerInfoSchema', () => {
		it('should validate valid server info', () => {
			const info = {
				startTimestamp: new Date().toISOString(),
				serverTime: new Date().toISOString(),
				nodeVersion: 'v20.0.0',
				expressVersion: '5.0.0',
				user: {
					username: 'admin',
					fullName: 'Admin',
					loginTimestamp: new Date().toISOString(),
				},
			};
			expect(ServerInfoSchema.parse(info)).toEqual(info);
		});

		it('should allow null user', () => {
			const info = {
				startTimestamp: new Date().toISOString(),
				serverTime: new Date().toISOString(),
				nodeVersion: 'v20.0.0',
				expressVersion: '5.0.0',
				user: null,
			};
			expect(ServerInfoSchema.parse(info)).toEqual(info);
		});
	});

	describe('ApiErrorSchema', () => {
		it('should validate valid error', () => {
			const error = {error: 'Something went wrong'};
			expect(ApiErrorSchema.parse(error)).toEqual(error);
		});
	});

	describe('HealthResponseSchema', () => {
		it('should validate valid health response', () => {
			const health = {status: 'ok'};
			expect(HealthResponseSchema.parse(health)).toEqual(health);
		});
	});

	describe('ServerEnvironmentSchema', () => {
		it('should validate and transform server environment', () => {
			const environment = {PORT: '4000', NODE_ENV: 'production'};
			expect(ServerEnvironmentSchema.parse(environment)).toEqual({PORT: 4000, NODE_ENV: 'production'});
		});

		it('should use defaults', () => {
			expect(ServerEnvironmentSchema.parse({})).toEqual({PORT: 3000, NODE_ENV: 'development'});
		});
	});

	describe('ClientEnvironmentSchema', () => {
		it('should validate valid client environment', () => {
			const environment = {VITE_API_URL: 'http://localhost:3000'};
			expect(ClientEnvironmentSchema.parse(environment)).toEqual(environment);
		});

		it('should reject invalid URL', () => {
			expect(() => ClientEnvironmentSchema.parse({VITE_API_URL: 'not-a-url'})).toThrow();
		});
	});
});
