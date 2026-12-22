import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const generator = fileURLToPath(new URL('./index.js', import.meta.url));

function createOutput(t) {
  const directory = mkdtempSync(path.join(tmpdir(), 'tdesign-api-generation-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  return directory;
}

function generate(directory, component, framework, flags) {
  execFileSync(process.execPath, [generator, component, framework, ...(flags ? [flags] : [])], {
    cwd: directory,
    maxBuffer: 4 * 1024 * 1024,
  });
}

function readVue2Props(directory, component, fileName = 'props.ts') {
  const file = path.join(directory, 'packages/products/tdesign-vue/src', component, fileName);
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  const exports = {};
  runInNewContext(outputText, { exports });
  return exports.default;
}

function assertTypesCompile(files) {
  const program = ts.createProgram(files, {
    noEmit: true,
    skipLibCheck: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ESNext,
  });
  // 检查生成模块的实际导入与签名；common.ts 引用的组件库依赖不在临时产物目录中安装。
  const diagnostics = files.flatMap((file) => {
    const source = program.getSourceFile(file);
    return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)];
  });
  assert.equal(
    diagnostics.length,
    0,
    ts.formatDiagnostics(diagnostics, {
      getCanonicalFileName: (file) => file,
      getCurrentDirectory: () => process.cwd(),
      getNewLine: () => '\n',
    }),
  );
}

test('ALL regenerates Vue2 props with the defaults used by each component', (t) => {
  const directory = createOutput(t);
  // 模拟 CI 中没有同级组件库、只有已提交的生成文件。
  const productRoot = path.join(directory, 'packages/products/tdesign-vue/src');
  for (const file of ['checkbox/checkbox-group-props.ts', 'table/primary-table-props.ts']) {
    const target = path.join(productRoot, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, 'export default {};');
  }
  generate(directory, 'ALL', 'Vue(PC)');

  const selectInput = readVue2Props(directory, 'select-input');
  assert.equal(Object.hasOwn(selectInput.popupVisible, 'default'), true);
  assert.equal(selectInput.popupVisible.default, undefined);
  assert.equal(selectInput.defaultPopupVisible.name, 'Boolean');
  assert.equal(readVue2Props(directory, 'auto-complete').value.default, undefined);
  assert.equal(readVue2Props(directory, 'tag-input').value.default, undefined);
  const popup = readVue2Props(directory, 'popup');
  assert.equal(Object.hasOwn(popup.visible, 'default'), true);
  assert.equal(popup.visible.default, undefined);
  const checkbox = readVue2Props(directory, 'checkbox');
  assert.equal(Object.hasOwn(checkbox.checked, 'default'), true);
  assert.equal(checkbox.checked.default, undefined);
  const checkboxGroup = readVue2Props(directory, 'checkbox', 'checkbox-group-props.ts');
  assert.equal(checkboxGroup.value.default, undefined);
  assert.equal(checkboxGroup.defaultValue.default().length, 0);
  const rangeInput = readVue2Props(directory, 'range-input');
  assert.equal(rangeInput.value.default, undefined);
  assert.equal(rangeInput.defaultValue.default().length, 0);
  assert.equal(readVue2Props(directory, 'cascader').value.default().length, 0);
  assert.equal(readVue2Props(directory, 'date-picker').value.default, '');
  const primaryTable = readVue2Props(directory, 'table', 'primary-table-props.ts');
  assert.equal(primaryTable.expandedRowKeys.default().length, 0);
  assert.equal(primaryTable.selectedRowKeys.default().length, 0);
  const slider = readVue2Props(directory, 'slider');
  assert.equal(slider.value.default, undefined);
  assert.equal(slider.defaultValue.default, undefined);
  assert.equal(readVue2Props(directory, 'pagination').current.default, 1);
});

test('single component generation uses the same Vue2 prop defaults as ALL', (t) => {
  const directory = createOutput(t);
  generate(directory, 'SelectInput', 'Vue(PC)');
  const { popupVisible } = readVue2Props(directory, 'select-input');
  assert.equal(Object.hasOwn(popupVisible, 'default'), true);
  assert.equal(popupVisible.default, undefined);
});

test('ALL still honors an explicit useDefault flag', (t) => {
  const directory = createOutput(t);
  generate(directory, 'ALL', 'Vue(PC)', 'useDefault');
  assert.equal(readVue2Props(directory, 'pagination').current.default, undefined);
});

test('Loading emits the application context only for Vue3, in types and docs', (t) => {
  const directory = createOutput(t);
  const files = [];
  for (const [framework, componentRoot] of [
    ['Vue(PC)', 'tdesign-vue/src'],
    ['VueNext(PC)', 'tdesign-vue-next/packages/components'],
  ]) {
    const root = path.join(directory, 'packages/products', componentRoot);
    mkdirSync(root, { recursive: true });
    copyFileSync(new URL(`../../products/${componentRoot}/common.ts`, import.meta.url), path.join(root, 'common.ts'));
    generate(directory, 'Loading', framework);
    const file = path.join(root, 'loading/type.ts');
    const types = readFileSync(file, 'utf8');
    const docs = readFileSync(path.join(root, 'loading/loading.md'), 'utf8');
    if (framework === 'Vue(PC)') {
      assert.doesNotMatch(types, /AppContext/);
      assert.doesNotMatch(docs, /^context \|/m);
      assert.match(types, /LoadingMethod = \(options: boolean \| TdLoadingProps\) => LoadingInstance/);
    } else {
      assert.match(types, /context\?: AppContext/);
      assert.match(docs, /^context \|/m);
    }
    files.push(file);
  }
  assertTypesCompile(files);
});

test('UniApp ChatContent imports the context type exported by ChatMarkdown', (t) => {
  const directory = createOutput(t);
  generate(directory, 'ChatContent', 'UniApp');
  generate(directory, 'ChatMarkdown', 'UniApp');
  const root = path.join(directory, 'packages/products/tdesign-miniprogram/packages/uniapp-pro-components/chat');
  assertTypesCompile([path.join(root, 'chat-content/type.ts'), path.join(root, 'chat-markdown/type.ts')]);
});
