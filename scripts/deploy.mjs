import { access } from 'node:fs/promises';
import ghPages from 'gh-pages';

const { WILDBIRD_GH_USER: owner, WILDBIRD_GH_REPO: repository } = process.env;
if (!owner || !repository) throw new Error('Run gh-push.bat to choose a GitHub repository.');
await access('build/index.html');

const repo = `https://github.com/${owner}/${repository}.git`;
await new Promise((resolve, reject) => {
  ghPages.publish('build', { repo, branch: 'gh-pages', nojekyll: true }, error => {
    if (error) reject(error);
    else resolve();
  });
});
const host = `${owner}.github.io`;
const path = repository.toLowerCase() === host.toLowerCase() ? '/' : `/${repository}/`;
console.log(`Published the gh-pages branch. Site URL: https://${host}${path}`);
console.log(`For the first deployment, select gh-pages / (root) at https://github.com/${owner}/${repository}/settings/pages`);
