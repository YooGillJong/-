import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {dirname, resolve, relative, isAbsolute, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

// Export only committed, session-authored learning notes. No credentials or database records.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== '--site-path') {
  console.error('Usage: node tools/sync-study-site.mjs --site-path <existing Sites checkout>');
  process.exit(1);
}
const checkout = resolve(args[1]);
const config = JSON.parse(readFileSync(resolve(root, 'docs/learning/manifest.json'), 'utf8'));
const hosting = JSON.parse(readFileSync(resolve(checkout, '.openai/hosting.json'), 'utf8'));
if (hosting.project_id !== config.siteProjectId) throw new Error('Site identity differs from docs/learning/manifest.json.');
if (!existsSync(resolve(checkout, 'worker/index.js'))) throw new Error('Open the existing rendering-notes source checkout first.');
const git = (...values) => execFileSync('git', values, {cwd:root, encoding:'utf8', windowsHide:true}).trim();
if (git('branch', '--show-current') !== config.branch) throw new Error('Switch to the configured engine source branch first.');
if (git('status', '--porcelain', '--', 'docs/learning', 'tools/sync-study-site.mjs'))
  throw new Error('Commit docs/learning and the exporter before syncing so the source commit is reproducible.');
const commit = git('rev-parse', 'HEAD');
const timestamp = new Date(git('show', '-s', '--format=%cI', commit)).toISOString();
const categories = new Set(['그래픽스 기초','소프트웨어 렌더링','DirectX 11','DirectX 12','Vulkan','셰이더','C++']);
const slugs = new Set();
const notes = config.notes.map((entry, order) => {
  if (!/^[a-z0-9-]+$/.test(entry.slug) || slugs.has(entry.slug)) throw new Error('Invalid or duplicate note slug.');
  slugs.add(entry.slug);
  if (!categories.has(entry.category) || !Array.isArray(entry.tags)) throw new Error('Invalid note category or tags.');
  const file = resolve(root, 'docs/learning', entry.file);
  const local = relative(resolve(root, 'docs/learning'), file);
  if (isAbsolute(local) || local === '..' || local.startsWith('..' + sep) || !local.endsWith('.md'))
    throw new Error('Learning note path must stay inside docs/learning.');
  const body = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!body.startsWith('# ') || body.length > 250000) throw new Error('Invalid or oversized Markdown note.');
  const documentPath = 'docs/learning/' + local.split(sep).join('/');
  for (const path of entry.codePaths ?? []) {
    const codeFile = resolve(root, path);
    const codeRelative = relative(root, codeFile);
    if (isAbsolute(codeRelative) || codeRelative.startsWith('..') || !existsSync(codeFile)) throw new Error('Invalid code reference.');
  }
  return {
    id:'git-' + entry.slug, title:entry.title, category:entry.category, status:'학습 중',
    tags:entry.tags, body, updatedAt:timestamp, source:'repository', order,
    documentPath, codePaths:entry.codePaths ?? [],
  };
});
const snapshot = {
  version:1, title:config.title, sessionDate:config.sessionDate, repositoryUrl:config.repositoryUrl,
  branch:config.branch, commit, syncedAt:timestamp, siteSourceBranch:config.siteSourceBranch, notes,
};
mkdirSync(resolve(checkout, 'data'), {recursive:true});
writeFileSync(resolve(checkout, 'data/repository-notes.js'),
  '// Generated from committed docs/learning by tools/sync-study-site.mjs.\nexport const repositorySnapshot = '
  + JSON.stringify(snapshot, null, 2) + ';\n', 'utf8');
console.log(`Synced ${notes.length} learning notes from ${commit.slice(0, 7)} to ${checkout}`);
