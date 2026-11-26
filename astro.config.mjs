import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://docs.tensorbase.ai',
  integrations: [
    starlight({
      title: 'Tensorbase',
      description: 'Documentation for Tensorbase: serverless functions, edge workers, sandboxes and desktops for agents.',
      logo: { light: './src/assets/logo-light.svg', dark: './src/assets/logo-dark.svg' },
      favicon: '/favicon.svg',
      customCss: ['./src/styles/theme.css'],
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Tensorbaseai' }],
      sidebar: [
        { label: 'Start here', items: ['start/overview', 'start/quickstart', 'start/authentication'] },
        { label: 'Compute', items: ['compute/functions', 'compute/endpoints', 'compute/task-queues', 'compute/edge-workers', 'compute/images-secrets-volumes'] },
        { label: 'Agents', items: ['machines/sandboxes', 'machines/desktops'] },
        { label: 'Reference', items: ['reference/cli', 'reference/python', 'reference/javascript', 'reference/http-api', 'reference/limits'] },
      ],
    }),
  ],
});
