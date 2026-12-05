import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';

const roots = ['js', 'scripts'];
const sourceFiles = [];
const testFiles = [];

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(path);
      continue;
    }

    if (!/\\.(?:js|mjs)$/.test(entry.name)) continue;
    sourceFiles.push(path);
    if (/^test-.+\\.mjs$/.test(entry.name)) testFiles.push(path);
  }
}

for (const root of roots) walk(root);

sourceFiles.sort();
testFiles.sort();

function run(label, args) {
  console.log('\\n' + label);
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

for (const file of sourceFiles) {
  run('Syntax: ' + relative(process.cwd(), file), ['--check', file]);
}

if (testFiles.length === 0) {
  console.error('No test-*.mjs files were found.');
  process.exit(1);
}

console.log('\\nDiscovered ' + testFiles.length + ' test files.');
for (const file of testFiles) {
  run('Test: ' + relative(process.cwd(), file), [file]);
}

run('Repository structure checks', ['scripts/check-structure.mjs']);
console.log('\\nAll validation checks passed.');
