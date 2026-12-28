# tdesign-generate-api

组件 API 数据按组件存放在 `packages/data`，该目录是唯一数据源。服务、CLI 和生成脚本直接读取这些 JSON 文件。

组件清单、插件和 TS 类型登记在 `packages/scripts/map.json`。未登记的数据文件、以及未合并到父组件的独立 TS 类型，**不会**单独输出文档 / `type.ts` / `props.ts` 目录。

默认产物写到本仓库 `packages/products/<框架>`。按组件、按框架按需导出，不要全量刷新 `props.ts` / `md`。

## 常用命令

| 命令                                     | 作用                                     |
| -------------------------------------- | -------------------------------------- |
| `pnpm api:add --help`                  | 给已有组件新增 API                            |
| `pnpm api:update --help`               | 修改已有 API                               |
| `pnpm api:lint`                        | 校验并自动修复部分格式，写回 `packages/data`         |
| `pnpm api:docs -- --help`              | 导出文档、类型、props                          |
| `pnpm api:vscode -- '<framework>'`     | 生成 vscode-tdesign 插件用的属性说明             |
| `pnpm api:completion -- '<framework>'` | 生成 Vetur / Volar 模板补全                  |
| `pnpm api:test`                        | 生成 / 联调 vitest 用例，见 `vitest/README.md` |
| `pnpm api:configurable`                | 生成可配置 props JSON                       |

`api:add` / `api:update` 执行前先看 `--help`。对象类型使用 `--field_type Object`，`--custom_field_type` 写成 `Name【interface Name { key?: Type }】`。

### `api:add` / `api:update`

- 命令别名：`api:add` 即 `node packages/scripts/cli/index.js`，`api:update` 即 `node packages/scripts/cli/index.js update`。
- 支持 `--stdin` 传入单条记录或记录数组（JSON），此时不可再传其他字段参数；也支持逗号分隔数组值（如 `--field_type String,Number`）和 `--field_enum a,b,c`。
- 必填：`--component`、`--field_name`、`--field_category`、`--platform_framework`。
- 选填：`--field_type`、`--custom_field_type`、`--field_default_value`、`--field_enum`、`--field_desc_zh`、`--field_desc_en`、`--event_input`、`--event_output`、`--trigger_elements`、`--syntactic_sugar`、`--version`、`--test_description`、`--field_required`、`--deprecated`、`--support_default_value`、`--html_attribute`；布尔字段为 `true` 时保存，`false` 省略。
- `component` 必须在 `map.json` 的 `components` 中登记；`field_category` / `platform_framework` / `field_type` 的取值也以 `map.json` 为准。
- `VueNext(PC)` 与 `Vue(PC)` 共用记录，CLI 会自动把 `VueNext(PC)` 改为 `Vue(PC)`。
- `Events` 类别的 `field_name` 若带 `on[A-Z]` 前缀，会自动去掉 `on` 并转小驼峰，如 `onVisibleChange` → `visibleChange`。
- `syntactic_sugar` 仅支持 `v-model` | `sync`，且仅当 `platform_framework` 含 `Vue(PC)`、`Vue(Mobile)` 或 `UniApp` 时可用。
- `field_enum` 仅在 `field_type` 含 `String` 或 `Number` 时可用，且必须是非空字符串数组。
- `version` 必须是 JSON 对象。
- `api:add` 会查重：同 `component` + `field_category` + `field_name` 且平台重叠时报错；平台不重叠时允许另写记录并给出提示。
- `api:update` 按同 `component` + `field_category` + `field_name` 且平台重叠匹配，必须唯一命中一条，否则报错（可收窄 `--platform_framework`）。
- 插件 API（`component` 以 `$` 开头）会自动维护整数 `order`；非插件 API 不保存 `order`。
- 写入后同时重排 `packages/data/<组件家族>.json` 中的记录与字段键顺序，排序规则见 `lint/record-order.js`。

### `api:lint`

`node packages/scripts/lint/index.js`，校验并自动修复 `packages/data/*.json`：

- 必填字段：`id`、`platform_framework`、`component`、`field_category`、`field_name`、`field_type`。
- 字段键顺序按 `lint/record-order.js` 的 `RECORD_FIELD_ORDER`；自动清理空字符串 / `null` 选填字段、值为 `false` 的布尔字段，以及已移除的派生字段（`field_category_text`、`platform_framework_text`、`field_type_text`、`readonly`、`create_time`、`update_time`）。
- 自动压缩 `event_input`、`event_output`、`custom_field_type`、`trigger_elements` 中的首尾空白与连续空格。
- 校验 `id` 整数且全局唯一、文件名与组件家族一致、枚举值合法、插件 `order` 为整数且非插件不含 `order`。
- 校验通过后输出 `API data valid: <N> records in <M> component files`。

## `pnpm api:docs`

一次只生成**一个组件 + 一个框架**。多个组合分别执行。

```bash
pnpm api:docs -- --help
pnpm api:docs -- <component> '<framework>' [flags]
```

### 框架

| 端      | `api:add` / `api:update` 的 `--platform_framework` | `api:docs`（各执行一次）                           |
| ------ | ------------------------------------------------- | ------------------------------------------- |
| Web    | `Vue(PC),React(PC)`                               | `Vue(PC)`、`VueNext(PC)`、`React(PC)`         |
| 移动端    | `Vue(Mobile),React(Mobile),Miniprogram`           | `Vue(Mobile)`、`React(Mobile)`、`Miniprogram` |
| UniApp | `UniApp`                                          | `UniApp`                                    |

`Vue(PC)` 是 Vue2，`VueNext(PC)` 是 Vue3。未指定 flags 时不要加 flags。

```bash
# 单组件：文档 + type.ts + props / defaultProps
pnpm api:docs -- Dialog 'Vue(PC)'
pnpm api:docs -- Dialog 'VueNext(PC)'
pnpm api:docs -- Dialog 'React(PC)'

pnpm api:docs -- Select 'Vue(PC)'

# 直接写到同级组件库仓库
pnpm api:docs -- Button 'VueNext(PC)' finalProject
```

`Vue(PC)` 按 `config/vue2-prop-defaults.js` 中的属性配置生成默认值。`VueNext(PC)`、`Vue(Mobile)` 会自动按 `useDefault` 生成 props。

### 全量文档

`ALL` 默认生成文档、类型和 props。仅生成文档时加 `onlyDocs`。

```bash
pnpm api:docs -- ALL 'Vue(PC)' onlyDocs
pnpm api:docs -- ALL 'VueNext(PC)' onlyDocs
pnpm api:docs -- ALL 'React(PC)' onlyDocs
pnpm api:docs -- ALL 'Vue(Mobile)' onlyDocs
pnpm api:docs -- ALL 'React(Mobile)' onlyDocs
pnpm api:docs -- ALL 'Miniprogram' onlyDocs
pnpm api:docs -- ALL 'UniApp' onlyDocs
```

全量文档只处理 `map.json` 里已登记的名称。中英文各跑一遍，每次中文导出都会把语言重置为 `zh`，避免上一轮英文残留。

### flags

多项用逗号连接，例如 `useDefault,finalProject`。

| name          | description                                 |
| ------------- | ------------------------------------------- |
| finalProject  | 写到同级组件库。默认写本仓库 `packages/products`          |
| onlyDocs      | 只出文档                                    |
| useDefault    | 手动将 Vue2 受控 props 的默认值设为 `undefined` |
| vitest        | 同时输出测试用例                                    |
| isUseUnitTest | 同时输出单元测试                                    |

## 产物规则

父子关系统一由 `config/files-combine.js` 决定。该文件把各端关系拆成四张表，按框架叠加：

| 表                                 | 适用端               | 用途                                |
| ---------------------------------- | -------------------- | ----------------------------------- |
| `COMPONENT_API_MD_MAP`             | 所有端               | 文档合并到父组件目录（通用）        |
| `MOBILE_COMPONENT_API_MD_MAP`      | H5 端                | 文档合并，覆盖与 Web 异构的组件     |
| `MINIPROGRAM_COMPONENT_API_MD_MAP` | 小程序 / UniApp      | 文档合并（小程序专有）              |
| `CHAT_COMPONENT_MAP`               | 带独立 chat 包的框架 | Chat 系列拆分到 `@tdesign-xxx/chat` |

`TYPES_COMBINE_MAP` / `MOBILE_TYPES_COMBINE_MAP` / `MINIPROGRAM_TYPES_COMBINE_MAP` 与之对应，决定 `type.ts` 落哪个组件目录。

H5 表只叠加给 H5，小程序表只叠加给小程序，两张表互不叠加，因此它们内部不需要 `excludes`；只有通用表需要标注哪些端不适用。

各端叠加哪几张表写在 `FRAMEWORK_MAP_TAGS`，脚本侧只用这几个方法，不要再写 `if (framework === ...)`：

- `getDocsComponentMaps(framework)` / `getTypesComponentMaps(framework)`：取当前框架「父组件 -> 子组件列表」
- `getDocsCombineMap(framework)` / `getTypesCombineMap(framework)`：取当前框架已叠加、未筛选的配置表

单条配置支持三种写法：`['A', 'B']`（全端生效）、`{ list, includes }` / `{ list, excludes }`（限定端）、`[{ list, includes }]`（同一父组件在不同端的多套关系）。

- 仅文档需要、类型已在 `common.ts` 或父组件内联的 TS（如 `TScroll`、`ScrollbarValues`）不要再单独建目录

`map.json` 里 `type: "TS"` 的是类型，`type: "plugin"` 的是插件，二者都不出 `props.ts`。未在 map 登记的名称不出独立目录。

### Vue / UniApp / 小程序 `props.ts`

- 类型导入一律 `import type`
- `from 'vue'` 写在内部 `./type` 前面，import 之间不插空行
- `String` 且无默认值时输出 `default: ''`，避免 `'undefined'`
- `TNode` 在小程序 / UniApp 中只保留插槽能力，从 `type` 中移除 `Function`
- 数组 / 对象默认值用 `() => ...` 工厂函数，避免实例共享引用；`field_enum` 会生成 `validator`
- `syntactic_sugar` 的受控属性（`v-model` / `sync`）会额外生成 `defaultXxx` 非受控属性；Vue3 的 `v-model` 还会生成 `modelValue`

```ts
import type { PropType } from 'vue';
import type { TdDialogProps } from './type';
export default {
```

### React `type.ts` / `defaultProps.ts`

- 类型导入一律 `import type`
- `from 'react'` 写在组件 / `common` 前面
- React 生成 `defaultProps.ts`，跳过 `deprecated` 的 API

```ts
import type { MouseEvent, KeyboardEvent } from 'react';
import type { ButtonProps } from '../button';
import type { TNode, Styles, AttachNode } from '../common';
```

### 文档语言

`generateDocs` 中文不传 `language`，英文传 `language: 'en'`。模块级语言状态用 `language || 'zh'`，同一进程里先英后中不会把中文 md 写成英文。

## `pnpm api:vscode`

生成 vscode-tdesign 插件用的属性说明，不是模板补全。

```bash
pnpm api:vscode -- 'Vue(PC)'
pnpm api:vscode -- 'React(PC)'
```

## `pnpm api:completion`

生成 Vue / UniApp 模板补全：`helper/` 下的 `web-types.json`、`tags.json`、`attributes.json`，以及 `global.d.ts`。仅支持 `Vue(PC)`、`VueNext(PC)`、`Vue(Mobile)`、`UniApp`；UniApp 无 helper 文件，仅生成 volar。代码提示只按通用表 + Chat 表取父子关系，不叠加 H5 / 小程序侧配置。

```bash
pnpm api:completion -- 'Vue(PC)'
pnpm api:completion -- 'VueNext(PC)'
pnpm api:completion -- 'Vue(Mobile)'
pnpm api:completion -- 'UniApp'

# 写到同级组件库
pnpm api:completion -- 'VueNext(PC)' finalProject
```

## `pnpm api:configurable`

生成组件示例用的可配置 props JSON，输出到 `usageDemoBasePath`（`$compName` 替换为 kebab-case 组件名）。只按通用表 + Chat 表取父子关系；`Extends` 中的 `Pick` / `Omit` 会展开为具体属性。用法：`pnpm api:configurable -- <component> '<framework>'`（`component` 可为 `ALL`）。

## `pnpm api:test`

vitest 用例的联调脚本，用例数据保存在 `packages/data/*.json` 的 `test_description` 字段，本地开发用例写在 `packages/scripts/vitest/tests/<component>.js`。`test_description` 是 JSON 字符串，按 `PC` / `Mobile` 分组，规则见 `vitest/README.md`。

```bash
pnpm api:test -- <component> '<framework>' [watch]
```

- 执行时会先启动本地服务（`pnpm dev`，默认 `http://127.0.0.1:16001`），将 `vitest/tests/<component>.js` 写回源数据，再调用 `pnpm api:docs -- <component> '<framework>' vitest,finalProject` 输出到同级组件库。
- 带 `watch` 参数时监听 `vitest/tests/<component>.js`，文件变化后自动同步。
- 不要在开发本地用例时从 DB 拉取远程测试用例覆盖 `vitest/tests`，详见 `vitest/README.md`。
