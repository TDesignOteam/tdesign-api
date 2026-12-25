# TDesign 组件 API 规范细则

整理自本仓库 `packages/frontend/src/pages/api/README.md`（《API 设计规范》）、`packages/frontend/src/pages/api/const.js` 与 `packages/scripts/README.md`。评审时以本节条款为准。

## 1. 流程与多框架融合

- 组件进入开发阶段前，API 必须经过评审。
- 同一体系下 API 尽可能保持一致，允许各框架保留自身约定俗成的写法。
- React 保持 `onXxx` 小驼峰事件命名；Vue emit 保持中划线事件命名，同时**必须**支持与 React 相同的 Props 事件回调参数。

```html
<!-- For React -->
<Checkbox onChange={onChange} />

<!-- For Vue -->
<checkbox @change="onChange" />

<!-- For Vue，仅 template 生效，JSX 中无效 -->
<checkbox :onChange="onChange" />
```

## 2. TNode

当需要在子组件中嵌入自定义内容时，统一使用 `TNode` 描述自定义节点类型，而不是 `Function` / `ReactNode` / `Slot` 等框架专属类型。

组件子节点统一使用 `content` 描述，各框架同时保持原有特性：

- React：同时支持 `children` 和 `content`，`children` 在源数据中单独声明（如 `Button.json` 的 `children` 仅面向 `React(PC)` / `React(Mobile)`）。React 的 `TElement` 表示只接受 ReactElement，`TNode` 表示接受任意 ReactNode，`TNode<T>` 表示会向渲染函数输出参数 `T`。
- Vue：同时支持 `content` / `default` 插槽与同名 props 渲染节点，**Props Function 优先级大于 Slot**。
- Miniprogram / UniApp：纯 `TNode` 类型只保留插槽能力，从生成的 `type` 中移除 `Function`（即不生成对应 props）；混合类型（如 `String,TNode`）保留非 `TNode` 类型作为 props。
- 只有一个插槽时为默认插槽。

```ts
/** TNode For React */
type TNode<T = undefined> = T extends {} ? ((props: T) => ReactNode) : ReactNode;

/** TNode For Vue2(props) */
type TNode<T = any> = (h: CreateElement, props?: T) => TNodeReturnValue;

/** TNode For Vue3(props) */
type TNode<T = any> = (h: typeof import('vue').h, props?: T) => import('vue').VNodeChild;
```

```html
<!-- Vue Slot -->
<t-button>按钮</t-button>
<t-button><template #content>按钮</template></t-button>

<!-- Vue Props -->
<t-button :default="() => <div><TIcon />按钮</div>" />
<t-button :content="() => <div><TIcon />按钮</div>" />
```

**属性和插槽同名**：在 Vue 中看到 `TNode`，表示 API 属性与插槽同时支持、名称相同，且 Props Function 优先级大于 Slot；在小程序 / UniApp 中 `TNode` 仅表示同名插槽。

## 3. 属性透传

存在依赖关系的组件，父组件需默认支持透传子组件的全部 API：

- `Select` 必须包含 `PopupProps`（`popupProps`）。
- `TreeSelect` 必须包含 `TreeProps`（`treeProps`）。
- `Popconfirm` / `Dropdown` / `ColorPicker` 等包含 `popupProps`。
- 同类还有 `BaseTable.pagination`（类型 `PaginationProps`）、`CalendarController` 的 `mode` / `month` / `year` 复合对象内嵌套 `radioGroupProps` / `selectProps` 等。

命名规范：被使用组件名 + `Props`，如 `popupProps`、`treeProps`。透传也可能通过 `Extends` 实现（如 `Tooltip.json` 使用 `Extends: Omit<TdPopupProps, ...>`）或放在复合配置对象中（如 `BaseTable` 的 `pagination`），评审时以源数据实际形态为准，不要求一律拆成顶层 `<组件名>Props`。

## 4. 事件规范

命名格式：`onXxxChange` / `onXxxClick` / `onXxxKeydown` / `onXxxKeyup` / `onXxxHover`，基础交互事件可直接用 `onChange` / `onClick` / `onHover` / `onKeydown` / `onKeyup`（如 `Button.json:click`、`Input.json:change`）。

| 框架 / 用法 | 命名方式 | 示例 |
| --- | --- | --- |
| React 事件 props | 小驼峰，带 `on` | `onPageSizeChange` |
| Vue props 事件回调 | 小驼峰，带 `on` | `onPageSizeChange` |
| Vue emit 事件（文档展示） | 中划线，不带 `on` | `page-size-change` |
| Miniprogram 事件（文档展示） | 中划线，不带 `on` | `page-size-change` |

同一语义的事件在不同框架文档展示写法不同，例如 `cellClick`：Vue emit / 小程序文档为 `cell-click`，Vue props 与 React 为 `onCellClick`。事件同时也需要作为 props 提供。

```html
<div :onClick="onClick">For Vue Props</div>
<div @click="onClick">For Vue Emit Event</div>
```

```jsx
<div onClick={onClick}>For React Props</div>
```

源数据（`packages/data`）中事件名按规范不带 `on`、使用小驼峰，如 `visibleChange`。`api:add` / `api:update` 会自动去掉 `on[A-Z]` 前缀并转小驼峰并给出警告；生成各端产物时再按上表转换（Vue props / React 为 `on` + 首字母大写的小驼峰 `getEventName`，Vue emit / 小程序文档展示为中划线 `getVueEventEmitName` / `kebabCaseComponent`）。历史存量数据中存在少量 `on` 前缀事件（如 `Upload.oneFileFail`、`Upload.oneFileSuccess`），不要求破坏性重命名。

## 5. 参数的无序性

避免使用位置参数（如 `(h, row, rowIndex, col, colIndex, xxx)`）：调用者必须记住顺序，且顺序调整会造成 breaking change。

- 事件参数和函数参数一般只存在一个 Object，特殊情况允许两个。
- 为支持 Vue 语法糖，`change` 相关事件第一个参数必须为 `value`；额外环境参数（如 `MouseEvent`）放在第二个参数 `context`。
- 涉及数据流的事件参数：`(value, context: { e: MouseEvent })`；其他事件参数：`(context: { e: MouseEvent })`。

示例：

- Anchor `click` 参数为 `(link: { href: string; title: string; e: MouseEvent })`，单一 Object。
- Popup `visibleChange` 参数为 `(visible: boolean, context: PopupVisibleChangeContext)`，两个参数（PC 端；移动端 / 小程序第二参为 `trigger: PopupSource`）。

历史存量 API 及移动端 / 小程序的特殊参数形态（如部分 `change` 事件使用单个 `context: { value }` 对象）以 `packages/data` 实际定义为准，不要求破坏性改造；上述规则主要用于约束**新增或改动**的 API。

## 6. 单一原则

一个 API 只做一件事，避免 API 变化时影响多个事件；一件事物尽量用一个 API 表示以保证互斥性。

- 互斥特性应放在同一个枚举 API 中，天然互斥：`variant = 'base' | 'outline' | 'dashed' | 'text'`。
- 同一概念的不同形态合并为一个 API + 联合类型，而不是拆成多个 API：

  | 不推荐 | 推荐 |
  | --- | --- |
  | `placeholder` / `start-placeholder` / `end-placeholder` | `placeholder: string \| [string, string]` |
  | `plain` / `round` / `circle` 并存 | 用一个枚举 API 表达互斥形态 |

## 7. 元素定位层级

层级相关组件在 CSS 中预设默认 `zIndex`；复杂业务场景可提供建议范围作参考，具体数值见 `references/z-index.md`。

由于业务场景可能要求两个层级组件的高低关系相反（例如 Dropdown 中点击弹出 Dialog 要求 Dialog 高于 Popup；Dialog 中的 Select 要求 Popup 高于 Dialog），因此层级组件全部提供 `zIndex` API，由用户自行决定。

核对默认值时注意：CSS 预设默认值写在样式中，Web / H5 端源数据的 `zIndex` 通常没有 `field_default_value`（在 `field_desc_zh` 中说明「样式默认为 …」），小程序 / UniApp 端则通常填写具体数值。默认值没有绝对正解，发现冲突时优先检查是否提供 `zIndex` API，不强制要求填默认值。

## 8. 其他命名规范

- 方法类 API 使用动词，其他类型使用名词。
- Vue 和 React 属性均使用小驼峰，如 `disabled`、`destroyOnClose`。
- API 命名尽可能避开 HTML 原生属性，避免冲突（如 button 的 `type` 属性）。
- 原生 HTML 属性由组件实现时支持透传，通常不在 `packages/data` 中重复声明；若需在源数据中标注透传的原生属性（如 `IconFont.json:style`），使用 `html_attribute: true`（仅值为 `true` 时保存，生成文档时输出「HTML 原生属性」标注，不输出到 `type.ts` / `props.ts`）。小程序原生属性通过 `MP_PROPS`（指定继承的原生组件名）与 `MP_EXCLUDE_PROPS`（过滤冲突属性）配合 `packages/scripts/types/miniprogram.js` 从微信官网拉取。
- 是否显示某个元素用 `show` 开头（而非 `is`），如 `showOverlay`。历史存量中存在 `is[A-Z]` 属性（如 `Calendar.isShowWeekendDefault`、`Watermark.isRepeat`、`Chat.isStreamLoad`），不要求破坏性重命名，仅约束新增 API。
- 尺寸枚举类 `size` 的可选值优先使用 `small/medium/large`；数值、像素或特殊业务尺寸（如 `QRCode.size`、`Rate.size`、`Loading.size`）以源数据为准，不强行统一。
- 不同组件的相同行为命名尽可能保持一致。
- 为了清晰表达 Vue 的 v-model，需要指明 model 对应的 props 和 events；Vue 组件涉及数据变化的 API 通过 `syntactic_sugar` 标注 `v-model` 或 `sync`：Vue2 输出 `.sync`，Vue3 / Vue(Mobile) / UniApp 输出 `v-model:name`（v-model 相关 API 除外）。`syntactic_sugar` 要求 `platform_framework` 至少包含 `Vue(PC)`、`Vue(Mobile)` 或 `UniApp` 之一（可与 `React(Mobile)` / `Miniprogram` 共用同一条记录）；`api:add` / `api:update` 与 `api:lint` 均按此校验。
- 组件插件方法命名参考 `$Message.info`；源数据中插件组件名以 `$` 开头，插件 API 必须保存整数 `order`，非插件 API 不保存 `order`。

### 统一命名对照表

下表用于统一**语义与命名**；类型列为常见取值参考，实际类型以 `packages/data` 中对应记录为准。同一名称在不同组件或不同端可能有不同语义（如 `Navbar.placeholder` / `TabBar.placeholder` 为 `Boolean`，`clearable` 可为 `Object`，`loading` 可为 `TNode/Object/String`），评审语义时须结合组件上下文。

| 描述 | 名称 | 常见类型 / 事件参数 |
| --- | --- | --- |
| 选中值，唯一标识 | `value` | - |
| 占位符 | `placeholder` | `String`（部分区间 / 小程序 API 为 `String \| Array` 或 `String \| TNode`） |
| 描述组件不同风格 | `theme` | `String` |
| 尺寸，可选值优先 `small/medium/large` | `size` | `String`（特殊组件可为数值 / 像素值） |
| 是否可见 | `visible` | `Boolean` |
| 禁用状态 | `disabled` | `Boolean` |
| 只读状态 | `readonly` | `Boolean` |
| 是否多选 | `multiple` | `Boolean` |
| 布局 | `layout` | `String` |
| 有边框（默认无边框组件） | `bordered` | `Boolean` |
| 无边框（默认有边框组件） | `borderless` | `Boolean` |
| 元素呈现位置，如 `center` 或 `top` | `placement` | `String` |
| 关闭按钮 | `closeBtn` | `String / Boolean / Object / TNode` |
| 确认按钮 | `confirmBtn` | `String / Object / TNode` |
| 取消按钮 | `cancelBtn` | `String / Object / TNode` |
| 偏移量，如 `[-100, '10em']` | `offset` | - |
| 空数据元素（默认文案由全局配置提供） | `empty` | `String / TNode / Object / Array` |
| 是否可搜索过滤 | `filterable` | `Boolean` |
| 是否允许清空 | `clearable` | `Boolean` |
| 是否处于加载中 | `loading` | `Boolean` |
| 对象属性别名设置，如 `{ label: 'text', value: 'id' }`，用于 Tree/Select/Table/Cascader | `keys` | `Object` |
| 前置图标 | `prefixIcon` | `TNode` |
| 后置图标 | `suffixIcon` | `TNode` |
| 底部 | `footer` | - |
| 内容 | `body` | - |
| 头部 | `header` | - |
| 挂载元素，用于 Dialog/Drawer/Message 等 | `attach` | `String / Function / Object` |
| 防止滚动穿透 | `preventScrollThrough` | `Boolean` |
| 单元格，用于 Table/Calendar 等 | `cell` | - |
| 格式化数据 | `format` | `String / Function` |

## 参考文档

- `packages/frontend/src/pages/api/README.md`（API 设计规范）
- `packages/frontend/src/pages/api/const.js`（源数据录入提示与平台枚举）
- `packages/scripts/README.md`（数据源与导出产物规则）
- `packages/scripts/map.json`（组件、插件、TS 类型与枚举值登记）
- `packages/scripts/config/files-combine.js`（各端父子组件关系配置）
- `packages/scripts/lint/index.js`（源数据校验与自动修复规则）
