import posts from './posts.json';
import type { Locale } from './index';
import { postCopy } from './post-copy';

type Copy = (typeof postCopy)[Exclude<Locale, 'pt-BR'>];
const bullets = (items: string[]) => items.map((item) => '- ' + item).join('\n');
const numbered = (items: string[]) => items.map((item, index) => `${index + 1}. ${item}`).join('\n\n');
const codes = ['200 OK', '201 Created', '202 Accepted', '203 Non-Authoritative Information', '204 No Content', '205 Reset Content', '206 Partial Content', '207 Multi-Status'];

function electron(c: Copy['electron']) {
  const [title, description, headings, intro, how, components, integration, advantages, challengesIntro, challenges, casesIntro, conclusion] = c;
  return { title, description, body: [
    '## ' + headings[0], intro, '## ' + headings[1], how, bullets(components), integration,
    '## ' + headings[2], numbered(advantages), '## ' + headings[3], challengesIntro, bullets(challenges),
    '## ' + headings[4], casesIntro, bullets(['Visual Studio Code', 'Slack', 'Discord', 'WhatsApp Desktop', 'Figma']),
    '## ' + headings[5], ...conclusion,
  ].join('\n\n') };
}

function hello(c: Copy['hello']) {
  const [title, description, headings, intro, helloText, example, lorem, loremEnd, notFound, success, successEnd, otherCodes, codeDescriptions, informational, art, extras, welcome, signoff, author] = c;
  const table = ['| HTTP | |', '| --- | --- |', ...codes.map((code, index) => `| **${code}** | ${codeDescriptions[index]} |`)].join('\n');
  return { title, description, body: [
    intro, '---', '## 👋 Hello, World!', helloText,
    '```js\n// ' + example + '\nconsole.log("Hello, World!");\n```',
    '## 📄 Lorem Ipsum', lorem, '> _"Lorem ipsum dolor sit amet, consectetur adipiscing elit..."_', loremEnd,
    '## ❌ ' + headings[0], notFound, headings[1], '#### ' + headings[2], success, successEnd,
    otherCodes, table, '### ' + headings[3], informational, art,
    '## 💡 ' + headings[4], bullets(extras), '## 🚀 ' + headings[5], welcome,
    '```bash\necho "' + signoff + '"\n```', '---',
    author + ' [Wellington do Nascimento](https://linkedin.com/in/wellnas)',
  ].join('\n\n') };
}

export function localizedPost<T extends (typeof posts)[number]>(post: T, locale: Locale): T {
  if (locale === 'pt-BR') return post;
  const copy = postCopy[locale];
  const translated = post.slug.startsWith('electron-') ? electron(copy.electron)
    : post.slug.startsWith('hello-world-') ? hello(copy.hello) : undefined;
  return translated ? { ...post, ...translated } : post;
}
