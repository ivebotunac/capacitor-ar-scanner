// Usage: node scripts/check-release.mjs v9.0.0 [--print-tag]
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const { version, publishConfig } = JSON.parse(read('package.json'));
const [ref, flag] = process.argv.slice(2);

const problems = [];
if (ref !== `v${version}`) problems.push(`the release is ${ref}, package.json says ${version}`);
if (JSON.parse(read('package-lock.json')).version !== version) problems.push('package-lock.json has another version');
if (!read('CHANGELOG.md').includes(`\n## ${version} (`)) problems.push(`CHANGELOG.md has no "## ${version} (date)"`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

// A prerelease must not reach people who install the latest version.
const tag = version.includes('-') ? 'next' : (publishConfig?.tag ?? 'latest');
console.log(flag === '--print-tag' ? tag : `${ref} is ready, npm tag ${tag}`);
