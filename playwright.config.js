import { defineConfig } from '@playwright/test';

// Real browsers, connected over WebRTC through a local copy of the PeerJS server.
const peer = { host: 'localhost', port: 9100, path: '/', secure: false, config: { iceServers: [] } };

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: true,
  use: {
    baseURL: 'http://localhost:5199',
    viewport: { width: 390, height: 664 }, // an iPhone with Safari's bars showing
    hasTouch: true,
    launchOptions: { args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] },
  },
  webServer: [
    { command: 'node e2e/relay-server.js', port: 9101, reuseExistingServer: !process.env.CI },
    { command: 'npx peerjs --host 0.0.0.0 --port 9100', port: 9100, reuseExistingServer: !process.env.CI },
    {
      command: 'npx vite --port 5199 --strictPort', port: 5199, reuseExistingServer: !process.env.CI,
      env: { VITE_PEER: JSON.stringify(peer), VITE_RELAYS: '["ws://localhost:9101/mqtt"]' },
    },
  ],
});
