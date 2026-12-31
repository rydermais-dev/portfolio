import { writeFile } from 'node:fs/promises';
import posts from '../content/posts.json';
import { locales } from '../content';
import { localizedPost } from '../content/post-translations';

const seed = posts.map(post => ({
  slug: post.slug,
  translations: Object.fromEntries(locales.map(locale => {
    const { title, description, body } = localizedPost(post, locale);
    return [locale, { title, description, body }];
  })),
  published: true
}));
await writeFile('../api/src/seed-posts.json', JSON.stringify(seed));
