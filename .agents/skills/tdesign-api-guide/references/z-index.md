# 组件 zIndex 规范

层级相关组件在 CSS 中提供预设默认 `zIndex`，一般业务无需关心；复杂场景通过 `zIndex` API 自行控制层级关系，并参考下表的建议范围。

## PC 端

| 组件 | 建议 zIndex 范围 | 组件默认 zIndex |
| --- | --- | --- |
| BackTop 返回顶部 | 300 ~ 400 | 300 |
| Affix 固钉 | 500 ~ 600 | 500 |
| Drawer 抽屉 | 1500 ~ 1600 | 1500 |
| Dialog 对话框 | 2500 ~ 2600 | 2500 |
| ImageViewer 图片预览 | 3000 ~ 3100 | 3000 |
| Loading 加载 | 3500 ~ 3600 | 3500 |
| Popup 弹框气泡 | 5500 ~ 5600 | 5500 |
| Message 消息 | 6000 ~ 6100 | 6000 |
| Notification 消息通知 | 6000 ~ 6100 | 6000 |

> PC 端与移动端现已分开规划；移动端 Toast 见下表。

Popup / Drawer / Dialog 可尝试使用相同 `zIndex` 处理三者关系：先发生先显示，后发生后显示，相同层级使用 1500。

## 移动端（vue-mobile）

| 组件 | 建议 zIndex 范围 | 组件默认 zIndex |
| --- | --- | --- |
| Drawer 抽屉（底层基于 Popup） | 1500 ~ 1600 | 1500 |
| Dialog 对话框（底层基于 Popup） | 1500 ~ 1600 | 1500 |
| Toast 组件 | 2000 ~ 2500 | 2000 |
| Message 消息 | 5000 ~ 5100 | 5000 |
| Popup 弹出层 | 1500 ~ 1600 | 1500 |
| Overlay 遮罩层 | 1000 ~ 1500 | 1000 |

层级关系：Popup < Dialog = Drawer < Toast < Message。

## 小程序

小程序原生 Tabbar 权重为 9999，因此所有组件权重在移动端基础上 + 10000。

| 组件 | 建议 zIndex 范围 | 组件默认 zIndex |
| --- | --- | --- |
| Drawer 抽屉（底层基于 Popup） | 11500 ~ 11600 | 11500 |
| Dialog 对话框（底层基于 Popup） | 11500 ~ 11600 | 11500 |
| Toast 组件 | 12000 ~ 12500 | 12000 |
| Message 消息 | 15000 ~ 15100 | 15000 |
| Popup 弹出层 | 11500 ~ 11600 | 11500 |
| DropdownMenu 下拉菜单 | 11500 ~ 11600 | 11600 |
| Overlay 遮罩层 | 11000 ~ 11500 | 11000 |

## 评审要点

- 层级类组件应提供 `zIndex` API，默认值按上表对应端核对。
- 若同一组件在不同端默认值不同，按目标端分别核对，不要强求一致。
- 默认值没有绝对正解，业务侧可按需覆盖；发现需求冲突时不要强制修改默认值，优先检查是否支持 `zIndex` API。
- 源数据核对可参考 `packages/data/` 中对应组件的 `zIndex` 记录（如 `Popup.json`、`Dialog.json`、`Drawer.json`、`Overlay.json`、`Message.json`、`MessageOptions.json`）。

## 参考文档

- `packages/frontend/src/pages/api/README.md`（API 设计规范）
- `packages/scripts/README.md`（数据源与导出产物规则）
