import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { excerpt, postHref } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = (await getCollection('blog')).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );

  return rss({
    title: 'Risan Bagja',
    description:
      'Jurnal pribadi, catatan perjalanan, dan cerita-cerita yang patut diingat dari Risan Bagja.',
    site: context.site ?? 'https://blog.risanb.com',
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    items: posts.map((post) => ({
      title: post.data.title,
      description: excerpt(post),
      pubDate: post.data.date,
      link: postHref(post.id),
      categories: [...post.data.categories, ...post.data.tags],
    })),
    customData:
      '<language>id</language><atom:link href="https://blog.risanb.com/rss.xml" rel="self" type="application/rss+xml"/>',
  });
}
