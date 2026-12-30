import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const guides = readdirSync(join(root, 'docs')).map((name) => `docs/${name}`);
const skill = 'skills/capacitor-ar-scanner/SKILL.md';
const texts = ['README.md', 'AGENTS.md', ...guides];
const blocks = texts.flatMap((path) =>
  [...read(path).matchAll(/^```ts\n([\s\S]*?)^```/gm)].map(([, code]) => ({ path, code })),
);

/** What does not compile when each piece is a file of an app that has the plugin. */
function errors(pieces) {
  const files = new Map(
    pieces.map(({ path, code }, at) => [
      join(root, code.match(/^\/\/ ([\w-]+\.ts)\n/)?.[1] ?? `${path.replace(/\W/g, '-')}-${at}.ts`),
      code,
    ]),
  );
  const options = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    types: [],
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    paths: { 'capacitor-ar-scanner': [join(root, 'src/index.ts')] },
  };
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (path) => files.has(path) || fileExists(path);
  host.readFile = (path) => files.get(path) ?? readFile(path);
  host.getSourceFile = (path, ...rest) =>
    files.has(path) ? ts.createSourceFile(path, files.get(path), ...rest) : getSourceFile(path, ...rest);
  const program = ts.createProgram([...files.keys()], options, host);
  return ts
    .getPreEmitDiagnostics(program)
    .map((found) => `${found.file?.fileName}: ${ts.flattenDiagnosticMessageText(found.messageText, '\n')}`);
}

test('the TypeScript of the README and the guides compiles', () => {
  const wrong = "import { ARScanner } from 'capacitor-ar-scanner';\nawait ARScanner.capture({ barcode: true });";
  assert.equal(errors([{ path: 'wrong', code: wrong }]).length, 1);
  assert.ok(blocks.length > 5);
  assert.deepEqual(errors(blocks), []);
});

test('a page that closes while the camera starts ends with the camera off', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'docs-'));
  const { code } = blocks.find((block) => block.code.startsWith('// camera.ts'));
  const js = ts
    .transpile(code, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext })
    .replaceAll(/'(@capacitor\/core|capacitor-ar-scanner)'/g, "'./plugin.mjs'");
  // As the native side: a stop finds nothing to stop until the start is through
  writeFileSync(
    join(folder, 'plugin.mjs'),
    `export const state = { on: false, denied: false, hasLidar: true, listeners: 0 };
    const wait = () => new Promise((done) => setTimeout(done, 5));
    export const Capacitor = { isNativePlatform: () => true };
    export const ARScanner = {
      checkSupport: async () => ({ hasLidar: state.hasLidar }),
      addListener: async () => (state.listeners++, { remove: async () => void state.listeners-- }),
      startPreview: async () => {
        await wait();
        if (state.denied) throw new Error('Camera permission denied');
        state.on = true;
      },
      stopPreview: async () => void (state.on = false),
    };`,
  );
  writeFileSync(join(folder, 'camera.mjs'), js);
  const classes = new Set();
  globalThis.document = {
    documentElement: { classList: { add: (name) => classes.add(name), remove: (name) => classes.delete(name) } },
  };
  const load = (name) => import(pathToFileURL(join(folder, name)));
  const [{ state }, { openCamera, closeCamera }] = [await load('plugin.mjs'), await load('camera.mjs')];
  const now = () => [state.on, state.listeners, classes.size];

  await Promise.all([openCamera(() => {}), closeCamera()]);
  assert.deepEqual(now(), [false, 0, 0]);
  await Promise.all([openCamera(() => {}), closeCamera(), openCamera(() => {})]);
  assert.deepEqual(now(), [true, 1, 1]);
  await closeCamera();

  let ready = 0;
  await openCamera(() => ready++);
  assert.equal(ready, 0);
  await openCamera(() => ready++, true);
  assert.equal(ready, 1);
  await closeCamera();

  state.denied = true;
  await assert.rejects(
    openCamera(() => {}),
    /denied/,
  );
  assert.deepEqual(now(), [false, 0, 0]);
});

test('every reason a capture gives is explained', () => {
  const [, codes] = read('src/definitions.ts').match(/type CaptureIssueCode = ([^;]+);/);
  const guide = read('docs/measuring.md');
  for (const [, code] of codes.matchAll(/'(\w+)'/g)) assert.ok(guide.includes(`\`${code}\``), code);
});

test('the limits the guides name are the ones in the code', () => {
  const mesh = read('ios/Sources/ARScannerPlugin/MeshProcessor.swift');
  const preview = read('ios/Sources/ARScannerPlugin/CameraPreviewManager.swift');
  assert.match(mesh, /let searchRadius: Float = 0\.18\n/);
  assert.match(mesh, /let minObjectHeight: Float = 0\.005 /);
  assert.match(preview, /let maxAngle: Float = 12\.0\n/);
});

test('the package carries what the texts link to', () => {
  const { files, name } = JSON.parse(read('package.json'));
  for (const path of ['AGENTS.md', 'docs/', 'skills/']) assert.ok(files.includes(path), path);
  assert.match(read(skill), new RegExp(`^---\\nname: ${name}\\ndescription: .{1,1024}\\n`));
  const anchors = (path) =>
    [...read(path).matchAll(/^#+ (.+)$/gm)].map(([, title]) =>
      title
        .toLowerCase()
        .replace(/[^\w\- ]/g, '')
        .replaceAll(' ', '-'),
    );
  for (const guide of guides) {
    for (const path of ['README.md', 'AGENTS.md']) assert.ok(read(path).includes(`](${guide})`), `${path}: ${guide}`);
  }
  for (const path of [...texts, skill, 'CONTRIBUTING.md']) {
    for (const [, target, anchor] of read(path).matchAll(/\]\((?!http)([^)#]*)(?:#([^)]+))?\)/g)) {
      const file = target ? join(dirname(path), target) : path;
      assert.ok(existsSync(join(root, file)), `${path}: ${target}`);
      if (anchor) assert.ok(anchors(file).includes(anchor), `${path}: ${target}#${anchor}`);
    }
  }
});
