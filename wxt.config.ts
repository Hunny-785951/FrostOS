import { defineConfig } from 'wxt';

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'FrostOS',
    description: 'Frosted-glass New Tab OS with adaptive wallpaper themes, live scenes, custom clocks, Focus HUD, and quick launchers.',
    homepage_url: 'https://github.com/Hunny-785951/FrostOS-',
    permissions: ['storage', 'bookmarks'],
  },
  webExt: {
    startUrls: ['chrome://newtab'],
  },
});
