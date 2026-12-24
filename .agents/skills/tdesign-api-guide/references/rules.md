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

- React：同时支持 `children` 和 `content`。
- Vue：同时支持 `content` / `default` 插槽与同名 props 渲染节点。
- Angular：仅需支持 `content`（TemplateRef）。
- Miniprogram：支持 `content` 插槽，也支持同名 props 属性（只有一个插槽时为默认插槽）。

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

**属性和插槽同名**：只要看到 `TNode`，在 Vue 和 Miniprogram 中就表示 API 属性与插槽同时支持，且名称相同。

## 3. 属性透传

存在依赖关系的组件，父组件需默认支持透传子组件的全部 API：

- `Select` 必须包含 `PopupProps`（`popupProps`）。
- `TreeSelect` 必须包含 `TreeProps`（`treeProps`）。
- `Calendar` 包含 `ButtonProps` / `RadioGroupProps` / `SelectProps` 等多个透传。
- 同类还有 `Popconfirm` / `Tooltip` 的 `popupProps`、`Table` 的 `paginationProps` 等。

命名规范：被使用组件名 + `Props`，如 `popupProps`、`paginationProps`。

## 4. 事件规范

命名格式：`onXxxChange` / `onXxxClick` / `onXxxKeydown` / `onXxxKeyup` / `onXxxHover`，示例：`onVisibleChange`、`onConfirmClick`、`onKeydown`、`onEscKeydown`、`onEnter`。

| 框架 / 用法 | 命名方式 | 示例 |
| --- | --- | --- |
| React 事件 props | 小驼峰，带 `on` | `onPageSizeChange` |
| Vue props 事件回调 | 小驼峰，带 `on` | `onPageSizeChange` |
| Vue emit 事件 | 中划线，不带 `on` | `page-size-change` |
| Miniprogram 事件 | 中划线，不带 `on` | `page-size-change` |
| Angular 事件 | 驼峰，不带 `on` | `cancelClick` |

同一语义的事件在不同框架写法不同，例如 `cellClick`：Vue 为 `cell-click`，React 为 `onCellClick`。事件同时也需要作为 props 提供。

```html
<div :onClick="onClick">For Vue Props</div>
<div @click="onClick">For Vue Emit Event</div>
<div (cancelClick)="onCancelClick()">For Angular Event</div>
<div bindtap="onTap">For Miniprogram Emit Event</div>
```

```jsx
<div onClick={onClick}>For React Props</div>
```

源数据（`packages/data`）中事件名统一不带 `on`、使用小驼峰，如 `visibleChange`。`api:add` / `api:update` 会自动去掉 `on[A-Z]` 前缀并转小驼峰；生成各端产物时再按上表转换。

## 5. 参数的无序性

避免使用位置参数（如 `(h, row, rowIndex, col, colIndex, xxx)`）：调用者必须记住顺序，且顺序调整会造成 breaking change。

- 事件参数和函数参数一般只存在一个 Object，特殊情况允许两个。
- 为支持 Vue 语法糖，`change` 相关事件第一个参数必须为 `value`；额外环境参数（如 `MouseEvent`）放在第二个参数 `context`。
- 涉及数据流的事件参数：`(value, context: { e: MouseEvent })`；其他事件参数：`(context: { e: MouseEvent })`。

示例：

- Anchor `click` 参数为 `(link: { href: string; title: string; e: MouseEvent })`，单一 Object。
- Popup `visibleChange` 参数为 `(visible: boolean, context: PopupVisibleChangeContext)`，两个参数。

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

## 8. 其他命名规范

- 方法类 API 使用动词，其他类型使用名词。
- Vue 和 React 属性均使用小驼峰，如 `disabled`、`destroyOnClose`。
- API 命名尽可能避开 HTML 原生属性，避免冲突（如 button 的 `type` 属性）。
- 原生 HTML 属性由组件实现时支持透传，不在 `packages/data` 中重复声明（Vue 本身支持透传，React 需要代码实现）。
- 是否显示某个元素用 `show` 开头（而非 `is`），如 `showOverlay`。
- `size` 默认值固定为 `small/medium/large`。
- 不同组件的相同行为命名尽可能保持一致。
- 为了清晰表达 Vue 的 v-model，需要指明 model 对应的 props 和 events；Vue 组件涉及数据变化的 API 默认实现 `.sync` 语法糖（v-model 相关 API 除外）。
- 组件插件方法命名参考 `$Message.info`。

### 统一命名对照表

| 描述 | 名称 | 类型 / 事件参数 |
| --- | --- | --- |
| 选中值，唯一标识 | `value` | - |
| 占位符 | `placeholder` | `String` |
| 描述组件不同风格 | `theme` | `String` |
| 尺寸，可选值 `small/medium/large` | `size` | `String` |
| 是否可见 | `visible` | `Boolean` |
| 禁用状态 | `disabled` | `Boolean` |
| 只读状态 | `readonly` | `Boolean` |
| 是否多选 | `multiple` | `Boolean` |
| 布局 | `layout` | `String` |
| 有边框（默认无边框组件） | `bordered` | `Boolean` |
| 无边框（默认有边框组件） | `borderless` | `Boolean` |
| 元素呈现位置，如 `center` 或 `top` | `placement` | `String` |
| 关闭按钮 | `closeBtn` | `String / Boolean / TNode` |
| 确认按钮 | `confirmBtn` | `String / Object / TNode` |
| 取消按钮 | `cancelBtn` | `String / Object / TNode` |
| 偏移量，如 `[-100, '10em']` | `offset` | - |
| 空数据元素，默认值 `'暂无数据'` | `empty` | `String / TNode` |
| 是否可搜索过滤 | `filterable` | `Boolean` |
| 是否允许清空 | `clearable` | `Boolean` |
| 是否处于加载中 | `loading` | `Boolean` |
| 对象属性别名设置，如 `{ label: 'text', value: 'id' }`，用于 Tree/Select/Table/Cascader | `keys` | `Object` |
| 前置图标 | `prefixIcon` | `TNode` |
| 后置图标 | `suffixIcon` | `TNode` |
| 底部 | `footer` | - |
| 内容 | `body` | - |
| 头部 | `header` | - |
| 挂载元素，用于 Dialog/Drawer/Message 等 | `attach` | `String / Function` |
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
