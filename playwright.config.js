import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './test/browser',
	use: {
		baseURL: 'http://127.0.0.1:4177',
		trace: 'retain-on-failure',
	},
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		{ name: 'firefox', use: { ...devices['Desktop Firefox'] } },
		{ name: 'webkit', use: { ...devices['Desktop Safari'] } },
	],
	webServer: {
		command: 'node scripts/serve.js',
		url: 'http://127.0.0.1:4177/demo/',
		reuseExistingServer: false,
	},
});
