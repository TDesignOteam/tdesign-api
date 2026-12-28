# 组件 zIndex 规范

层级组件在 CSS 中预设默认 `zIndex`；复杂场景通过 `zIndex` API 自行控制，参考下表建议范围。

> 表中「组件默认 zIndex」为 **CSS 预设值 / 字段描述中的默认值**，不等于所有端 `field_default_value`：PC / H5 端通常无 `field_default_value`（写在样式 `@z-index-*` 中、`field_desc_zh` 说明），小程序 / UniApp 端仅 Dialog、Drawer、Overlay、Message 等直接填数值，`Guide` 全端为 `999999`。按目标端区分来源。

## PC 端

Web 侧数值为 `@z-index-*` 预设值；`MessageOptions.json`、`NotificationOptions.json`、`Guide.json` 直接填 `field_default_value`。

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

> PC 与移动端分开规划，移动端 Toast 见下表。BackTop、Tooltip、Notification 暂无 `zIndex` API（历史存量，不强制补）；Navbar、TabBar、Watermark 也提供 `zIndex`，以对应记录为准。

Popup / Drawer / Dialog 可用相同 `zIndex` 1500 实现「后发生者在上」。

## 移动端（vue-mobile）

数值为 `@z-index-*` 预设值；Web / H5 端通常无 `field_default_value`，小程序 / UniApp 端部分组件直接填数值。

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

> `ImageViewer`、`Popover`、`Loading`、`Toast` 暂无移动端 `zIndex` API 记录，数值仅来自 CSS 预设变量，不要求补齐。

## 小程序

原生 Tabbar 权重 9999，故组件在移动端基础上 + 10000（Overlay → 11000、Popup/Dialog/Drawer → 11500、DropdownMenu → 11600、Toast → 12000、Message → 15000）。数值来自 CSS 预设值或 `packages/data` 的 `field_desc_zh` / `field_default_value`（Dialog / Drawer = 11500、Message = 15000、Overlay = 11000 填在 `field_default_value`，其余在字段描述中）。`Guide.json` 例外：全端 `field_default_value` = 999999，不换算。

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

- 新增层级组件须提供 `zIndex`：PC / 移动端以 `@z-index-*` 为准，小程序 / UniApp 以移动端 + 10000 为基准并核对 `packages/data`；区分 CSS 预设值与 `field_default_value`；历史存量不要求补齐。
- 各端默认值可不同，按目标端核对；无绝对正解，冲突时优先检查是否提供 `zIndex` API，不强制改默认值。
- 源数据参考 `Popup.json`、`Dialog.json`、`Drawer.json`、`Overlay.json`、`Message.json`、`MessageOptions.json`。

## 参考文档

- `packages/frontend/src/pages/api/README.md`（API 设计规范）
- `packages/scripts/README.md`（数据源与导出产物规则）
