import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { sidebar } from './src/nav.mjs';

export default defineConfig({
  site: 'https://docs.tensorbase.ai',
  trailingSlash: 'always',
  // Pages that moved in the November 2026 restructure.
  redirects: {
    '/start/overview/': '/',
    '/machines/sandboxes/': '/agents/sandboxes/',
    '/machines/desktops/': '/agents/desktops/',
    '/compute/images-secrets-volumes/': '/storage/volumes/',
    '/reference/cli/': '/sdks/cli/',
    '/reference/python/': '/sdks/python/',
    '/reference/javascript/': '/sdks/javascript/',
    '/reference/http-api/': '/api-reference/',
    '/reference/limits/': '/operate/limits/',
  },
  integrations: [
    starlight({
      title: 'Tensorbase',
      description: 'Documentation for Tensorbase: serverless functions, edge workers, sandboxes, desktops and volumes for agents.',
      logo: { light: './src/assets/logo-light.svg', dark: './src/assets/logo-dark.svg', replacesTitle: false },
      favicon: '/favicon.svg',
      customCss: ['@fontsource-variable/inter', '@fontsource-variable/jetbrains-mono', './src/styles/theme.css'],
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Tensorbaseai' }],
      editLink: { baseUrl: 'https://github.com/Tensorbaseai/tensorbase-docs/edit/main/' },
      lastUpdated: false,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      components: {
        Header: './src/overrides/Header.astro',
        Sidebar: './src/overrides/Sidebar.astro',
        PageTitle: './src/overrides/PageTitle.astro',
        Footer: './src/overrides/Footer.astro',
      },
      expressiveCode: {
        themes: ['github-dark-default', 'github-light'],
        styleOverrides: {
          borderRadius: '0.75rem',
          borderColor: 'var(--tb-line)',
          codeFontFamily: 'var(--sl-font-mono)',
          codeFontSize: '0.8125rem',
          codeLineHeight: '1.7',
          frames: { shadowColor: 'transparent', editorActiveTabIndicatorTopColor: 'var(--sl-color-accent)' },
        },
      },
      sidebar,
    }),
  ],
});
