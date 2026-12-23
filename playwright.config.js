import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  forbidOnly: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8000',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] }
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://127.0.0.1:8000',
    stderr: 'ignore'
  }
});
