---
name: tdesign-api-guide
description: 按 TDesign《组件 API 制定指引》评审组件 API 设计，覆盖命名、事件、参数、TNode、属性透传、单一原则与 zIndex；也可用于新增或调整 API 前的合规建议。
---

# TDesign 组件 API 规范评审

依据 `packages/frontend/src/pages/api/README.md`（《API 设计规范》）及 `references/rules.md`、`references/z-index.md`，评审组件 API 并给出修改建议。

本 skill 仅做**规范评审**，不增删改数据、不导出文档；落地修改请用 `tdesign-api` skill。

## 评审流程

1. **定对象**：明确组件、框架（Vue2 / VueNext / React / Miniprogram / UniApp）与待评审 API。数据来自用户描述、代码 diff 或 `packages/data/<Component>.json`（含 `*Config.json`），`packages/data` 为唯一数据源。
   - `VueNext(PC)` 与 `Vue(PC)` 共用记录，核对 Vue3 按 `Vue(PC)`；同一 API 可能按 `platform_framework` 拆成多条不重叠记录，须合并判断。
   - 未指定框架时按**全框架一致性**检查，分别说明各框架差异。
2. **核规则**：按下方清单先查「必须修复」，再查「建议优化」；细则见 `references/rules.md`、`references/z-index.md`。对照 `packages/data` 复用统一命名；核对 `packages/scripts/map.json`（组件、插件、TS 类型与枚举登记）与 `packages/scripts/config/files-combine.js`（父子组件关系），未登记的 API 不输出文档或类型。
3. **出报告**：每条问题注明规则依据与建议写法。

   ```markdown
   ## 评审结论：通过 / 需修改

   ### 必须修复（违反规范）
   | API | 涉及框架 | 违反规则 | 问题说明 | 建议写法 |

   ### 建议优化
   | API | 涉及框架 | 相关规则 | 说明 | 建议写法 |
   ```

   无问题则写「未发现违反规范项」并列出已核对维度；规则例外或需 PMC 决策（历史兼容、特殊业务）时标注「需人工确认」并说明原因，不自行放宽规范。
4. **落地提示（可选）**：仅评审通过或用户要求修改时，提示用 `tdesign-api` 执行 `api:add` / `api:update`、`api:lint` 与导出；先 `--help`、先导出到 `packages/products`，未经确认禁止 `finalProject` 导出到组件库。

## 评审清单

### 必须修复

| 编号 | 规则 | 检查要点 |
| --- | --- | --- |
| R1 | 命名基础 | 小驼峰；方法用动词、其余用名词；避开 HTML 原生属性名；显示类用 `show` 而非 `is` |
| R2 | 统一命名 | 同语义用 `references/rules.md`「统一命名对照表」名称（`value`、`placeholder`、`theme`、`size`、`visible`、`disabled`、`attach`、`keys` 等）；表中类型仅供参考，以 `packages/data` 为准 |
| R3 | 事件命名 | 语义格式 `onXxxChange` / `onXxxClick` / `onXxxKeydown` / `onXxxKeyup` / `onXxxHover`，基础交互可直接 `onChange` / `onClick` / `onHover` / `onKeydown` / `onKeyup`；源数据不带 `on`、小驼峰（`visibleChange`）；Vue props 与 React 带 `on`（`onVisibleChange`），Vue emit 与小程序文档中划线不带 `on`（`visible-change`）；事件同时须作为 props 提供 |
| R4 | 参数无序性 | 单个 Object，最多两个；禁用位置参数；change 类首参 `value`、次参 `context`，其他事件单个 `context`（含 `e: MouseEvent`）；历史存量及移动端/小程序特殊形态以源数据为准 |
| R5 | TNode | 自定义节点统一 `TNode`，子节点统一 `content`；Vue 属性与插槽同名并存（Props Function 优先）；小程序 / UniApp 纯 `TNode` 仅插槽，从 `type` 移除 `Function`；React 同时支持 `children` 与 `content` |
| R6 | 属性透传 | 使用子组件时提供 `<组件名>Props`（`popupProps`、`treeProps` 等），或经 `Extends` / 复合对象透传；以源数据实际形态为准 |
| R7 | 单一原则 | 一个 API 只做一件事；互斥特性用单个枚举（如 `variant`）；同一概念多种形态合并为联合类型（`placeholder: string \| [string, string]`），避免 `start-placeholder` / `end-placeholder`、`round` + `circle` |
| R8 | zIndex | 新增层级类组件须提供 `zIndex`（历史存量 `BackTop`、`Tooltip`、`Toast`、`Notification` 不强制补）；默认值参照 `references/z-index.md`，以样式 `@z-index-*` 为准，区分 CSS 预设值与 `field_default_value`，冲突时优先检查是否支持 `zIndex` API |
| R9 | 源数据与框架约定 | 原生 HTML 属性由组件透传，不在 `packages/data` 重复声明，确需标注用 `html_attribute: true`；小程序原生属性经 `MP_PROPS` / `MP_EXCLUDE_PROPS` 拉取；`size` 优先 `small/medium/large`；Vue 数据变化 API 用 `syntactic_sugar` 标注 `v-model` / `sync`（`v-model` 需指明 props 与 events，`platform_framework` 至少含 `Vue(PC)`、`Vue(Mobile)` 或 `UniApp` 之一）；插件方法参考 `$Message.info`，插件 API 存整数 `order` |

### 建议优化

- 与同仓库组件同名同行为（`closeBtn`、`confirmBtn`、`cancelBtn`、`prefixIcon`、`suffixIcon`）。
- 多框架一致：差异仅限事件写法与节点承载方式（插槽 / props / children），不改语义与名称。
- 类型描述清晰，避免 `any` 或过宽联合类型。

## 评审边界

- 仅严格判定**本次新增或改动**的 API；历史存量不要求破坏性重命名，除非用户明确要求统一。
- 规范未覆盖或冲突时，以 `packages/frontend/src/pages/api/README.md` 及 PMC 决策为准，说明并请求确认，不臆造规则。
- 规范出处见 `references/rules.md` 末尾的参考文档列表。

## 参考文档

- `references/rules.md`：完整规范条款、示例与统一命名对照表
- `references/z-index.md`：各端 zIndex 默认值与建议范围
- `packages/frontend/src/pages/api/README.md`：API 设计规范（源数据表示、TNode 各框架类型、事件转换、`.sync`、插件命名）
- `packages/frontend/src/pages/api/const.js`：录入提示与平台枚举
- `packages/scripts/README.md`：数据源与导出产物规则
