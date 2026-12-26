// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import expressiveCode from 'astro-expressive-code';
import { unified } from '@astrojs/markdown-remark';
import { rehypeFigure } from './src/lib/rehype-figure.mjs';
import { remarkCoverImage } from './src/lib/remark-cover-image.mjs';
import { remarkHugoShortcodes } from './src/lib/remark-hugo-shortcodes.mjs';
import { monographLight } from './src/lib/shiki-monograph.mjs';

// blog.risanb.com — the personal half of the site, split out of risanb.com.
//
// Shares the design system, remark/rehype plugins and search island with the
// code site (risanb.com) so the two read as one publication, but owns its own
// content, content collection and deploy.
//
//   publicDir: 'static'   Hugo's static/ and Astro's public/ mean the same
//                         thing; reusing the name keeps the existing
//                         /favicon.png style paths working.
//   outDir: 'dist'        not Hugo's public/, so old and new builds never
//                         clobber each other during a migration.
export default defineConfig({
  site: 'https://blog.risanb.com',

  // Posts live at the root here: /<slug>/ , not /blog/<slug>/.
  build: { format: 'directory' },
  trailingSlash: 'always',

  publicDir: './static',
  outDir: './dist',

  integrations: [
    vue(),
    sitemap({
      // The pages are already on disk here, so the sitemap follows what each one says
      // about itself: a noindex page is left out, a post gives its own date. Other pages
      // get no lastmod, because Google ignores the field once it proves inaccurate.
      serialize(item) {
        const file = new URL(`./dist${new URL(item.url).pathname}index.html`, import.meta.url);
        const html = readFileSync(file, 'utf8');
        if (/<meta name="robots" content="noindex/.test(html)) {
          return undefined;
        }

        const modified = html.match(/<meta property="article:modified_time" content="([^"]+)"/)?.[1];
        return modified ? { ...item, lastmod: modified } : item;
      },
    }),
    expressiveCode({
      // One theme, deliberately — see the note in src/lib/shiki-monograph.mjs.
      themes: [monographLight],
      frames: { showCopyToClipboardButton: true },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },

  markdown: {
    // Configured on the unified processor explicitly (Astro 7+ default processor is Sätteri).
    processor: unified({
      remarkPlugins: [remarkCoverImage, remarkHugoShortcodes],
      remarkRehype: { footnoteLabel: 'Catatan kaki', footnoteBackLabel: 'Kembali ke teks' },
      rehypePlugins: [
        [
          rehypeFigure,
          {
            minConsecutive: 2,
            defaultLayout: 'bento',
            defaultLimit: 8,
            defaultLoop: true,
            defaultThumbnails: true,
          },
        ],
      ],
    }),
  },

  // Top-level `image` key, not `markdown.image` — nesting it under markdown
  // silently does nothing and silently drops srcset.
  image: {
    layout: 'constrained',
    responsiveStyles: true,
    // Astro's list starts at 640w. Gallery tiles (~130px on phones) and the
    // lightbox filmstrip (~112px) need the small widths, or the browser
    // downsamples a 640w file 5x and it smears while hover transitions run.
    breakpoints: [320, 480, 640, 750, 828, 1080, 1280, 1668, 2048, 2560],
  },
});
