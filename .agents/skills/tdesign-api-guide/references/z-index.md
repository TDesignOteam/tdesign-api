# 组件 zIndex 规范

层级相关组件在 CSS 中提供预设默认 `zIndex`，一般业务无需关心；复杂场景通过 `zIndex` API 自行控制层级关系，并参考下表的建议范围。

> 下表「组件默认 zIndex」为 **CSS 预设默认值 / 源数据字段描述中的默认值**，不等于所有端 `packages/data` 中的 `field_default_value`。Web / H5 端 `zIndex` 的 `field_default_value` 通常为 `undefined`，默认值写在样式中，并在 `field_desc_zh` 中说明（如「Web 侧样式默认为 2500，移动端样式默认 1500，小程序样式默认为 11500」）；小程序 / UniApp 端部分组件（Dialog、Drawer、Overlay、Message）直接填写数值，其余仍写在字段描述中。核对时按目标端区分来源。

## PC 端

| 组件 | 建议 zIndex 范围 | 组件默认 zIndex（CSS / 源数据） |
| --- | --- | --- |
| BackTop 返回顶部 | 300 ~ 400 | 300 |
| Affix 固钉 | 500 ~ 600 | 500 |
| Drawer 抽屉 | 1500 ~ 1600 | 1500 |
| Dialog 对话框 | 2500 ~ 2600 | 2500 |
| ImageViewer 图片预览 | 3000 ~ 3100 | 3000 |
| Loading 加载 | 3500 ~ 3600 | 3500 |
| Popup 弹框气泡 | 5500 ~ 5600 | 5500 |
| Message 消息 | 6000 ~ 6100 | 6000（`MessageOptions.json` 的 `field_default_value`） |
| Notification 消息通知 | 6000 ~ 6100 | 6000（`NotificationOptions.json` 的 `field_default_value`） |

> PC 端与移动端现已分开规划；移动端 Toast 见下表。

Popup / Drawer / Dialog 可尝试使用相同 `zIndex` 处理三者关系：先发生先显示，后发生后显示，相同层级使用 1500。

## 移动端（vue-mobile）

| 组件 | 建议 zIndex 范围 | 组件默认 zIndex（CSS / 源数据） |
| --- | --- | --- |
| Drawer 抽屉（底层基于 Popup） | 1500 ~ 1600 | 1500 |
| Dialog 对话框（底层基于 Popup） | 1500 ~ 1600 | 1500 |
| Toast 组件 | 2000 ~ 2500 | 2000 |
| Message 消息 | 5000 ~ 5100 | 5000（`Message.json` 字段描述「样式默认为 5000」） |
| Popup 弹出层 | 1500 ~ 1600 | 1500 |
| Overlay 遮罩层 | 1000 ~ 1500 | 1000（`Overlay.json` 字段描述「默认为 1000」） |

层级关系：Popup < Dialog = Drawer < Toast < Message。

## 小程序

小程序原生 Tabbar 权重为 9999，因此所有组件权重在移动端基础上 + 10000。下表数值对应 CSS 预设值或 `packages/data` 小程序 / UniApp 记录中的 `field_desc_zh` / `field_default_value`（部分组件填在 `field_default_value`，如 Dialog / Drawer = 11500、Message = 15000、Overlay = 11000；其余写在字段描述中）。

| 组件 | 建议 zIndex 范围 | 组件默认 zIndex（CSS / 源数据） |
| --- | --- | --- |
| Drawer 抽屉（底层基于 Popup） | 11500 ~ 11600 | 11500 |
| Dialog 对话框（底层基于 Popup） | 11500 ~ 11600 | 11500 |
| Toast 组件 | 12000 ~ 12500 | 12000 |
| Message 消息 | 15000 ~ 15100 | 15000 |
| Popup 弹出层 | 11500 ~ 11600 | 11500 |
| DropdownMenu 下拉菜单 | 11500 ~ 11600 | 11600（`DropdownMenu.json` 描述「默认为 11600」，位于建议范围上限） |
| Overlay 遮罩层 | 11000 ~ 11500 | 11000 |

## 评审要点

- 层级类组件应提供 `zIndex` API，默认值按上表对应端核对，并区分「CSS 预设默认值」与「源数据 `field_default_value`」。
- 若同一组件在不同端默认值不同，按目标端分别核对，不要强求一致。
- 默认值没有绝对正解，业务侧可按需覆盖；发现需求冲突时不要强制修改默认值，优先检查是否支持 `zIndex` API。
- 源数据核对可参考 `packages/data/` 中对应组件的 `zIndex` 记录（如 `Popup.json`、`Dialog.json`、`Drawer.json`、`Overlay.json`、`Message.json`、`MessageOptions.json`）。

## 参考文档

- `packages/frontend/src/pages/api/README.md`（API 设计规范）
- `packages/scripts/README.md`（数据源与导出产物规则）
