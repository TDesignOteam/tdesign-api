# TDesign 组件 API 规范细则

整理自 `packages/frontend/src/pages/api/README.md`（《API 设计规范》）、`packages/frontend/src/pages/api/const.js` 与 `packages/scripts/README.md`。评审以本节条款为准。

## 1. 流程与多框架融合

- 组件进入开发前，API 必须经过评审。
- 同一体系下 API 尽量一致，允许各框架保留约定俗成的写法。
- React 用 `onXxx` 小驼峰事件名；Vue emit 用中划线事件名，同时**必须**支持与 React 相同的 Props 事件回调参数。

```html
<!-- For React -->
<Checkbox onChange={onChange} />

<!-- For Vue -->
<checkbox @change="onChange" />

<!-- For Vue，仅 template 生效，JSX 中无效 -->
<checkbox :onChange="onChange" />
```

## 2. TNode

子组件中嵌入自定义内容时，统一用 `TNode` 描述节点类型，不用 `Function` / `ReactNode` / `Slot` 等框架专属类型。

子节点统一用 `content` 描述，各框架保持原有特性：

- React：同时支持 `children` 与 `content`，`children` 在源数据单独声明（如 `Button.json` 的 `children` 仅面向 `React(PC)` / `React(Mobile)`）。`TElement` 只接受 ReactElement，`TNode` 接受任意 ReactNode，`TNode<T>` 向渲染函数输出参数 `T`。
- Vue：同时支持 `content` / `default` 插槽与同名 props，**Props Function 优先级大于 Slot**。
- Miniprogram / UniApp：纯 `TNode` 仅保留插槽，从 `type` 移除 `Function`（不生成对应 props）；混合类型（如 `String,TNode`）保留非 `TNode` 部分作为 props。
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

**属性和插槽同名**：Vue 中 `TNode` 表示属性与插槽同名并存（Props Function 优先于 Slot）；小程序 / UniApp 中仅表示同名插槽。

## 3. 属性透传

父组件需默认透传所依赖子组件的全部 API：

- `Select` → `popupProps`（`PopupProps`）；`TreeSelect` → `treeProps`（`TreeProps`）；`Popconfirm` / `Dropdown` / `ColorPicker` → `popupProps`。
- 复合对象形态：`BaseTable.pagination`（`PaginationProps`）、`CalendarController` 的 `mode` / `month` / `year` 内嵌 `radioGroupProps` / `selectProps`。

命名：被使用组件名 + `Props`。也可经 `Extends`（如 `Tooltip.json` 的 `Extends: Omit<TdPopupProps, ...>`）或复合对象透传；以源数据实际形态为准，不要求一律拆成顶层 `<组件名>Props`。

## 4. 事件规范

命名格式：`onXxxChange` / `onXxxClick` / `onXxxKeydown` / `onXxxKeyup` / `onXxxHover`，基础交互事件可直接用 `onChange` / `onClick` / `onHover` / `onKeydown` / `onKeyup`（如 `Button.json:click`、`Input.json:change`）。

| 框架 / 用法 | 命名方式 | 示例 |
| --- | --- | --- |
| React 事件 props | 小驼峰，带 `on` | `onPageSizeChange` |
| Vue props 事件回调 | 小驼峰，带 `on` | `onPageSizeChange` |
| Vue emit 事件（文档展示） | 中划线，不带 `on` | `page-size-change` |
| Miniprogram 事件（文档展示） | 中划线，不带 `on` | `page-size-change` |

同一语义事件在各端文档写法不同，如 `cellClick`：Vue emit / 小程序为 `cell-click`，Vue props 与 React 为 `onCellClick`。事件同时须作为 props 提供。

```html
<div :onClick="onClick">For Vue Props</div>
<div @click="onClick">For Vue Emit Event</div>
```

```jsx
<div onClick={onClick}>For React Props</div>
```

源数据事件名不带 `on`、小驼峰（`visibleChange`）；`api:add` / `api:update` 自动去掉 `on[A-Z]` 并转小驼峰（给出警告）。生成产物时按上表转换（Vue props / React 用 `getEventName`，Vue emit / 小程序文档用 `getVueEventEmitName` / `kebabCaseComponent`）。历史存量 `on` 前缀事件（`Upload.oneFileFail` 等）不要求重命名。

## 5. 参数的无序性

避免位置参数（如 `(h, row, rowIndex, col, colIndex, xxx)`）：调用者须记住顺序，调整顺序会造成 breaking change。

- 事件/函数参数一般单个 Object，特殊情况最多两个。
- 为支持 Vue 语法糖，`change` 相关事件首参必须为 `value`；额外环境参数（如 `MouseEvent`）放第二参 `context`。
- 数据流事件：`(value, context: { e: MouseEvent })`；其他事件：`(context: { e: MouseEvent })`。

示例：

- Anchor `click` 参数为 `(link: { href: string; title: string; e: MouseEvent })`，单一 Object。
- Popup `visibleChange` 参数为 `(visible: boolean, context: PopupVisibleChangeContext)`，两个参数（PC 端；移动端 / 小程序第二参为 `trigger: PopupSource`）。

历史存量及移动端 / 小程序特殊参数形态（如部分 `change` 事件用单个 `context: { value }`）以 `packages/data` 为准，不要求破坏性改造；上述规则主要约束**新增或改动**的 API。

## 6. 单一原则

一个 API 只做一件事，避免改动影响多个事件；同一事物尽量用一个 API 表示以保证互斥。

- 互斥特性应放在同一个枚举 API 中，天然互斥：`variant = 'base' | 'outline' | 'dashed' | 'text'`。
- 同一概念的不同形态合并为一个 API + 联合类型，而不是拆成多个 API：

  | 不推荐 | 推荐 |
  | --- | --- |
  | `placeholder` / `start-placeholder` / `end-placeholder` | `placeholder: string \| [string, string]` |
  | `plain` / `round` / `circle` 并存 | 用一个枚举 API 表达互斥形态 |

## 7. 元素定位层级

层级组件在 CSS 中预设默认 `zIndex`；复杂场景参考 `references/z-index.md` 的建议范围。

业务可能要求两个层级组件的高低关系相反（如 Dropdown 中弹出 Dialog 要求 Dialog 高于 Popup，Dialog 中 Select 要求 Popup 高于 Dialog），因此层级组件均须提供 `zIndex` API，由用户自行决定。

核对默认值时注意：CSS 预设值写在样式中，Web / H5 端通常无 `field_default_value`（在 `field_desc_zh` 说明「样式默认为 …」），小程序 / UniApp 端通常填写具体数值。默认值无绝对正解，冲突时优先检查是否提供 `zIndex` API，不强制填默认值。

## 8. 其他命名规范

- 方法类 API 使用动词，其他类型使用名词。
- Vue 和 React 属性均使用小驼峰，如 `disabled`、`destroyOnClose`。
- API 命名尽可能避开 HTML 原生属性，避免冲突（如 button 的 `type` 属性）。
- 原生 HTML 属性由组件透传，通常不在 `packages/data` 重复声明；需标注时（如 `IconFont.json:style`）用 `html_attribute: true`（仅 `true` 保存，文档输出「HTML 原生属性」标注，不进 `type.ts` / `props.ts`）。小程序原生属性经 `MP_PROPS`（继承的原生组件名）与 `MP_EXCLUDE_PROPS`（过滤冲突属性）配合 `packages/scripts/types/miniprogram.js` 从微信官网拉取。
- 显示类元素用 `show` 开头（非 `is`），如 `showOverlay`。历史存量 `is[A-Z]` 属性（`Calendar.isShowWeekendDefault`、`Watermark.isRepeat`、`Chat.isStreamLoad`）不要求破坏性重命名，仅约束新增 API。
- 尺寸枚举 `size` 优先 `small/medium/large`；数值、像素或特殊业务尺寸（`QRCode.size`、`Rate.size`、`Loading.size`）以源数据为准。
- 不同组件的相同行为尽量同名。
- Vue 数据变化 API 通过 `syntactic_sugar` 标注 `v-model` 或 `sync`，并指明对应 props 与 events：Vue2 输出 `.sync`，Vue3 / Vue(Mobile) / UniApp 输出 `v-model:name`（v-model 相关 API 除外）。`platform_framework` 至少含 `Vue(PC)`、`Vue(Mobile)` 或 `UniApp` 之一（可与 `React(Mobile)` / `Miniprogram` 共用记录）；`api:add` / `api:update` / `api:lint` 均按此校验。
- 插件方法参考 `$Message.info`；源数据插件组件名以 `$` 开头，插件 API 须保存整数 `order`，非插件不保存。

### 统一命名对照表

下表统一**语义与命名**；类型列为常见取值参考，实际以 `packages/data` 为准。同名 API 在不同组件或端语义可能不同（如 `Navbar.placeholder` / `TabBar.placeholder` 为 `Boolean`，`clearable` 可为 `Object`，`loading` 可为 `TNode/Object/String`），评审须结合组件上下文。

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
