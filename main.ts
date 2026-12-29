// Boost X entry: validates POSTS.json and copies it to the output directory.
// The house reads POSTS.json from the repository itself; this program just has
// to run cleanly twice and write the same bytes both times.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(repoDir, 'POSTS.json'), 'utf8');
const data = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error('POSTS.json must list 1 to 4 posts');
}

const pattern = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of data.posts) {
  if (typeof post !== 'string' || !pattern.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  const id = post.split('/status/')[1];
  if (seen.has(id)) throw new Error(`duplicate post id: ${id}`);
  seen.add(id);
  console.log(`post ${id}: ${post}`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'POSTS.json'), raw.endsWith('\n') ? raw : raw + '\n', 'utf8');
console.log(`wrote ${data.posts.length} posts to ${join(outDir, 'POSTS.json')}`);
