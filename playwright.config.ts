import 'dotenv/config';
import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';
import { VIEWPORT } from '@utils/viewports';
import { rpConfig } from './rpConfig/rpConfig';

const OTP_TESTS = /\.otp\.spec\.ts$/;

function selectedTests(): Pick<PlaywrightTestConfig, 'testMatch' | 'testIgnore'> {
  if (process.env.OTP) return { testMatch: OTP_TESTS };
  return { testIgnore: OTP_TESTS };
}

export default defineConfig({
  timeout: 60_000,
  ...selectedTests(),
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [
        ['html'],
        ['list'],
        ['@packageio/playwright-github-actions-reporter'],
        ['@reportportal/agent-js-playwright', rpConfig],
      ]
    : [['html'], ['list']],
  use: {
    baseURL: 'https://www.booking.com/',
    // Tests start in en-gb; Booking may pick the "current" language from Accept-Language (default en-US)
    locale: 'en-GB',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chrome-desktop',
      testDir: './tests/desktop',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: VIEWPORT.fullHd,
      },
    },
    {
      name: 'chrome-mobile',
      testDir: './tests/mobile',
      use: {
        ...devices['Pixel 7'],
        channel: 'chrome',
      },
    },
    {
      name: 'safari-desktop',
      testDir: './tests/desktop',
      timeout: 70_000, // Booking renders slowly in WebKit
      use: {
        ...devices['Desktop Safari'],
        viewport: VIEWPORT.fullHd,
      },
    },
    {
      name: 'safari-mobile',
      testDir: './tests/mobile',
      timeout: 70_000, // Booking renders slowly in WebKit
      use: {
        ...devices['iPhone XR'],
      },
    },
  ],
});
