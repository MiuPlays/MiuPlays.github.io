export const dynamic = 'force-static';

export default function manifest() {
  return {
    name: 'Miu Plays',
    short_name: 'Miu Plays',
    description: 'Honest indie game gameplay videos.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0d0518',
    theme_color: '#0d0518',
    icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }],
  };
}
