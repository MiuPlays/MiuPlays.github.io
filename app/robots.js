export const dynamic = 'force-static';

export default function robots() {
  return { rules: { userAgent: '*', allow: '/', disallow: '/editor.html' }, sitemap: 'https://miuplays.github.io/sitemap.xml', host: 'https://miuplays.github.io' };
}
