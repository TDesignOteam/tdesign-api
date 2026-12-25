---
name: tdesign-api-guide
description: 按 TDesign《组件 API 制定指引》评审与校验组件 API 设计，检查命名、事件、参数、TNode、属性透传、单一原则与 zIndex 等规范；新增或调整 API 前也可用于给出合规建议。
---

# TDesign 组件 API 规范评审

依据本仓库 `packages/frontend/src/pages/api/README.md`（《API 设计规范》）与 `references/rules.md`、`references/z-index.md`，对组件 API 设计进行评审与校验，输出可执行的修改建议。

本 skill 只负责**规范评审**，不负责 API 数据的增删改与文档导出；需要落地修改时使用 `tdesign-api` skill。

## 评审流程

1. **确定评审对象**
   - 明确组件名称、涉及框架（Vue2 / VueNext / React / Miniprogram / UniApp）以及待评审的 API 列表。
   - 数据来源可以是用户给出的 API 描述、代码 diff，或本仓库 `packages/data/<Component>.json`（及 `*Config.json`）中的定义。
   - `packages/data` 是唯一数据源；`packages/frontend/src/pages/api/README.md` 描述源数据的录入规范，`packages/scripts/README.md` 描述 CLI 与导出规则。
   - `VueNext(PC)`（Vue3）与 `Vue(PC)`（Vue2）共用 `packages/data` 记录，核对 Vue3 产物时按 `Vue(PC)` 记录检查；同一 API 可能拆成多条平台不重叠的记录，需按 `platform_framework` 合并判断。
   - 未指定框架时，按**全框架一致性**检查，并在报告中分别说明各框架差异。

2. **逐项核对规则**
   - 按下方「评审清单」逐条检查每个 API，优先检查阻断项，再检查建议项。
   - 详细规则、示例、命名对照表与 zIndex 数值见 `references/rules.md` 和 `references/z-index.md`。
   - 检索同仓库其他组件的已有 API（如 `packages/data/`），优先复用规范中的统一命名，避免同义异名。
   - 同时核对 `packages/scripts/map.json`（组件、插件、TS 类型与枚举值登记）与 `packages/scripts/config/files-combine.js`（父子组件关系）：未登记的 API 不会输出文档或类型。

3. **输出评审报告**
   按以下格式给出结论，每条问题都要指明规则依据与建议写法：

   ```markdown
   ## 评审结论：通过 / 需修改

   ### 必须修复（违反规范）
   | API | 涉及框架 | 违反规则 | 问题说明 | 建议写法 |

   ### 建议优化
   | API | 涉及框架 | 相关规则 | 说明 | 建议写法 |
   ```

   - 无问题时明确说明「未发现违反规范项」，并列出本次已核对的维度。
   - 规则存在例外或需要 PMC 决策（如历史兼容、特殊业务场景）时，标注「需人工确认」并说明原因，不要自行放宽规范。

4. **给出落地建议（可选）**
   - 仅当评审通过或用户要求修改时，提示可用 `tdesign-api` skill 执行 `api:add` / `api:update`、`api:lint` 与导出流程；按该 skill 流程先 `--help`、先导出到 `packages/products`，未经用户确认禁止 `finalProject` 导出到组件库。

## 评审清单

### 必须修复

| 编号 | 规则 | 检查要点 |
| --- | --- | --- |
| R1 | 命名基础 | Vue/React 属性使用小驼峰；方法类 API 用动词，其他用名词；避开 HTML 原生属性名；是否显示元素用 `show` 开头而非 `is` |
| R2 | 统一命名 | 与 `references/rules.md`「统一命名对照表」比对，相同语义必须使用统一名称（如 `value`、`placeholder`、`theme`、`size`、`visible`、`disabled`、`attach`、`keys` 等）；对照表中的类型仅作常见取值参考，以 `packages/data` 实际定义为准 |
| R3 | 事件命名 | 统一语义为 `onXxxChange` / `onXxxClick` / `onXxxKeydown` / `onXxxKeyup` / `onXxxHover`；基础交互事件可直接用 `onChange` / `onClick` / `onHover` / `onKeydown` / `onKeyup`；源数据（`packages/data`）中按规范不带 `on`、用小驼峰（如 `visibleChange`），`api:add` / `api:update` 会自动去掉 `on[A-Z]` 前缀；Vue props 与 React 为小驼峰带 `on`（`onVisibleChange`），Vue emit 与小程序文档中展示为中划线不带 `on`（`visible-change`）；事件同时需要作为 props 提供 |
| R4 | 参数无序性 | 事件/函数参数一般只用一个 Object，特殊不超过两个；禁止 `(h, row, rowIndex, col, colIndex)` 这类位置参数；change 类事件首参必须是 `value`，额外环境信息放入第二参 `context`；其他事件用单个 `context`（含 `e: MouseEvent`）；历史存量 API 及移动端/小程序特殊参数形态以源数据为准，不要求破坏性改造 |
| R5 | TNode | 自定义节点类型统一写 `TNode`；子节点统一使用 `content` 描述；Vue 中 `TNode` 表示属性与插槽同名且同时支持（Props Function 优先级大于 Slot）；小程序 / UniApp 中纯 `TNode` 只保留插槽能力，从 `type` 中移除 `Function`；React 同时支持 `children` 与 `content`（`children` 按源数据单独声明） |
| R6 | 属性透传 | 组件内部使用其他组件时，应提供 `<被使用组件名>Props`（如 `popupProps`、`treeProps`）透传其全部 API；也可能通过 `Extends` 或复合配置对象透传（如 `BaseTable.pagination`、`CalendarController` 的 `mode`/`month`/`year` 对象内嵌套 `selectProps`、`Tooltip` 继承 `TdPopupProps`），以源数据实际形态为准 |
| R7 | 单一原则 | 一个 API 只做一件事；互斥特性用单个枚举 API（如 `variant`）保证天然互斥；同一概念的多种形态合并为一个 API 与联合类型（如 `placeholder: string \| [string, string]`），避免 `start-placeholder` / `end-placeholder`、`round` + `circle` 这类拆分 |
| R8 | zIndex | 新增层级类组件需提供 `zIndex` API 以便业务侧处理复杂层级关系（历史存量如 `BackTop`、`Tooltip`、`Toast`、`Notification` 暂无该 API，不强制补）；默认值参照 `references/z-index.md`，PC / 移动端以组件库样式中的 `@z-index-*` CSS 变量为准，注意区分 CSS 预设默认值与源数据 `field_default_value`，发现冲突时优先检查是否支持 `zIndex` API，不强制要求填默认值 |
| R9 | 源数据与框架约定 | 原生 HTML 属性由组件实现透传，通常不在 `packages/data` 中重复声明；确需标注时使用 `html_attribute: true`（仅 `true` 保存），小程序原生属性通过 `MP_PROPS` / `MP_EXCLUDE_PROPS` 配合 `types/miniprogram.js` 从官网拉取；尺寸枚举类 `size` 可选值优先 `small/medium/large`；Vue 涉及数据变化的 API 需通过 `syntactic_sugar` 标明 `v-model` 或 `sync` 语法糖（`v-model` 需指明对应 props 与 events；`platform_framework` 至少包含 `Vue(PC)`、`Vue(Mobile)` 或 `UniApp` 之一，可与 React/小程序共用记录）；插件方法命名参考 `$Message.info`，且插件 API 保存整数 `order` |

### 建议优化

- 与同仓库已有组件保持相同行为、相同命名（如 `closeBtn`、`confirmBtn`、`cancelBtn`、`prefixIcon`、`suffixIcon`）。
- 多框架一致：框架差异仅限于事件写法与节点承载方式（插槽 / props / children），不改变 API 语义与名称。
- 类型描述清晰，避免模糊的 `any` 或过度宽泛的联合类型。

## 评审边界

- 只针对**本次新增或改动**的 API 严格判定；历史存量 API 不满足规范时，不要求破坏性重命名，除非用户明确要求统一。
- 规范未覆盖或存在冲突时，以本仓库 `packages/frontend/src/pages/api/README.md` 及 PMC 决策为准，向用户说明并请求确认，不臆造规则。
- 规范出处见 `references/rules.md` 末尾的参考文档列表。

## 参考文档

- `references/rules.md`：完整规范条款、代码示例与统一命名对照表
- `references/z-index.md`：各端组件 zIndex 默认值与建议范围
- `packages/frontend/src/pages/api/README.md`：本仓库《API 设计规范》（源数据表示、TNode 各框架类型、事件转换、`.sync`、插件命名）
- `packages/frontend/src/pages/api/const.js`：源数据录入提示与平台枚举
- `packages/scripts/README.md`：数据源与导出产物规则
