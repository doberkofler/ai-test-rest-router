/// <reference types="vite/client" />

declare global {
	const __BUILD_TIMESTAMP__: string;
}

export type BuildTimestamp = typeof __BUILD_TIMESTAMP__;
