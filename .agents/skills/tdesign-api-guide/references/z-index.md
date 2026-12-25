# 组件 zIndex 规范

层级相关组件在 CSS 中提供预设默认 `zIndex`，一般业务无需关心；复杂场景通过 `zIndex` API 自行控制层级关系，并参考下表的建议范围。

> 下表「组件默认 zIndex」为 **CSS 预设默认值 / 源数据字段描述中的默认值**，不等于所有端 `packages/data` 中的 `field_default_value`。PC / H5 端 `zIndex` 的 `field_default_value` 通常为 `undefined`，默认值写在样式中（PC 端与移动端均通过 `@z-index-*` 变量统一管理各组件层级），并在 `field_desc_zh` 中说明（如「Web 侧样式默认为 2500，移动端样式默认 1500，小程序样式默认为 11500」）；小程序 / UniApp 端部分组件（Dialog、Drawer、Overlay、Message）直接填写数值，其余仍写在字段描述中；`Guide` 全端 `field_default_value` 为 `999999`。核对时按目标端区分来源。

## PC 端

下表「组件默认 zIndex」为 PC 端样式中的 CSS 预设变量（`@z-index-*`），需与 `packages/data` 的 `field_default_value` / `field_desc_zh` 区分核对：PC 端 `zIndex` 的 `field_default_value` 通常为 `undefined`，默认值写在样式中并在字段描述里说明；`MessageOptions.json` / `NotificationOptions.json` / `Guide.json` 则直接填写数值。

| 组件 | 建议 zIndex 范围 | 组件默认 zIndex（CSS / 源数据） |
| --- | --- | --- |
| BackTop 返回顶部 | 300 ~ 400 | 300（`@z-index-back-top`） |
| Affix 固钉 / Sticky 吸顶 | 500 ~ 600 | 500（`@z-index-affix`；`Affix.json` 字段描述「样式默认为 500」） |
| Drawer 抽屉 | 1500 ~ 1600 | 1500（`@z-index-drawer`） |
| Dialog 对话框 | 2500 ~ 2600 | 2500（`@z-index-dialog`；`DialogConfig.json` 字段描述「默认为 2500」） |
| ImageViewer 图片预览 | 3000 ~ 3100 | 3000（`@z-index-image-viewer`） |
| Loading 加载 | 3500 ~ 3600 | 3500（`@z-index-loading`） |
| Popup 弹框气泡 | 5500 ~ 5600 | 5500（`@z-index-Popup`） |
| Tooltip 文字提示 | 5600 ~ 5700 | 5600（`@z-index-Tooltip`） |
| Message 消息 | 6000 ~ 6100 | 6000（`@z-index-message`；`MessageOptions.json` 的 `field_default_value`） |
| Notification 消息通知 | 6000 ~ 6100 | 6000（`@z-index-Notification`；`NotificationOptions.json` 的 `field_default_value`） |
| Dragging 拖拽中 | 6500 ~ 6600 | 6500（`@z-index-dragging`） |
| Guide 引导 | 999999 | 999999（`@z-index-guide`；`Guide.json` 的 `field_default_value`） |

层级关系：BackTop < Affix < Drawer < Dialog < ImageViewer < Loading < Popup < Tooltip < Message = Notification < Dragging < Guide。

> PC 端与移动端现已分开规划；移动端 Toast 见下表。BackTop、Tooltip、Notification 组件本体在 `packages/data` 中暂无 `zIndex` API 记录（历史存量，不强制补）；Navbar、TabBar、Watermark 等层级相关组件也提供 `zIndex`，核对时以对应组件记录为准。

Popup / Drawer / Dialog 可尝试使用相同 `zIndex` 处理三者关系：先发生先显示，后发生后显示，相同层级使用 1500。

## 移动端（vue-mobile）

下表「组件默认 zIndex」为移动端样式中的 CSS 预设变量（`@z-index-*`），需与 `packages/data` 的 `field_default_value` / `field_desc_zh` 区分核对：Web / H5 端 `zIndex` 通常没有 `field_default_value`，默认值写在 CSS 中并在字段描述里说明，小程序 / UniApp 端部分组件则直接填写数值。

| 组件 | 建议 zIndex 范围 | 组件默认 zIndex（CSS / 源数据） |
| --- | --- | --- |
| ImageViewer 图片预览 | 1000 ~ 1100 | 1000（`@z-index-image-viewer`） |
| Overlay 遮罩层 | 1000 ~ 1500 | 1000（`@z-index-overlay`；`Overlay.json` 字段描述「默认为 1000」） |
| Popup 弹出层 | 1500 ~ 1600 | 1500（`@z-index-popup`） |
| Popover 气泡 | 1500 ~ 1600 | 1500（`@z-index-popover`） |
| Drawer 抽屉（底层基于 Popup） | 1500 ~ 1600 | 1500 |
| Dialog 对话框（底层基于 Popup） | 1500 ~ 1600 | 1500 |
| DropdownMenu 下拉菜单 | 1600 ~ 1700 | 1600（`@z-index-dropdown-menu`；`DropdownMenu.json` 字段描述「默认为 1600」） |
| Toast 组件 | 2000 ~ 2500 | 2000（`@z-index-toast`） |
| Loading 加载 | 3500 ~ 3600 | 3500（`@z-index-loading`） |
| Message 消息 | 5000 ~ 5100 | 5000（`@z-index-message`；`Message.json` 字段描述「样式默认为 5000」） |
| Guide 引导 | 999999 | 999999（`@z-index-guide`；`Guide.json` 的 `field_default_value`） |

层级关系：ImageViewer = Overlay < Popup = Popover = Dialog = Drawer < DropdownMenu < Toast < Loading < Message < Guide。

> `ImageViewer`、`Popover`、`Loading`、`Toast` 在 `packages/data` 中暂无移动端 `zIndex` API 记录，上表数值仅来自 CSS 预设变量，不要求为历史存量组件补齐 API。

## 小程序

小程序原生 Tabbar 权重为 9999，因此所有组件权重在移动端基础上 + 10000（如 Overlay 1000 → 11000、Popup/Dialog/Drawer 1500 → 11500、DropdownMenu 1600 → 11600、Toast 2000 → 12000、Message 5000 → 15000）。下表数值对应 CSS 预设值或 `packages/data` 小程序 / UniApp 记录中的 `field_desc_zh` / `field_default_value`（部分组件填在 `field_default_value`，如 Dialog / Drawer = 11500、Message = 15000、Overlay = 11000；其余写在字段描述中）。`Guide.json` 为特例，全端 `field_default_value` 均为 999999，不按 +10000 换算。

| 组件 | 建议 zIndex 范围 | 组件默认 zIndex（CSS / 源数据） |
| --- | --- | --- |
| Drawer 抽屉（底层基于 Popup） | 11500 ~ 11600 | 11500 |
| Dialog 对话框（底层基于 Popup） | 11500 ~ 11600 | 11500 |
| Toast 组件 | 12000 ~ 12500 | 12000 |
| Message 消息 | 15000 ~ 15100 | 15000 |
| Popup 弹出层 | 11500 ~ 11600 | 11500 |
| DropdownMenu 下拉菜单 | 11600 ~ 11700 | 11600（`DropdownMenu.json` 描述「默认为 11600」） |
| Overlay 遮罩层 | 11000 ~ 11500 | 11000 |

## 评审要点

- 新增层级类组件应提供 `zIndex` API，默认值按上表对应端核对：PC 端与移动端均以组件库样式中的 `@z-index-*` 变量为准，小程序 / UniApp 端以移动端数值 + 10000 为基准并核对 `packages/data` 记录；区分「CSS 预设默认值」与「源数据 `field_default_value`」；历史存量组件（如 `BackTop`、`Tooltip`、`Toast`、`Notification`）暂无 `zIndex` API，不要求破坏性补齐。
- 若同一组件在不同端默认值不同，按目标端分别核对，不要强求一致。
- 默认值没有绝对正解，业务侧可按需覆盖；发现需求冲突时不要强制修改默认值，优先检查是否支持 `zIndex` API。
- 源数据核对可参考 `packages/data/` 中对应组件的 `zIndex` 记录（如 `Popup.json`、`Dialog.json`、`Drawer.json`、`Overlay.json`、`Message.json`、`MessageOptions.json`）。

## 参考文档

- `packages/frontend/src/pages/api/README.md`（API 设计规范）
- `packages/scripts/README.md`（数据源与导出产物规则）
