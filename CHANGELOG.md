# remons-render-markdown

## 2.1.4-beta.0

### Patch Changes

- 正文行高 22px → 28px（16px 字号对应 1.75），首行缩进开启时段间距 4px → 12px，改善手机窄屏上「一屏全是字」的拥挤感。

## 2.1.1

### Patch Changes

- 脚注区展开/收起补高度过渡：原生 `<details>` 的显隐由 `content-visibility` 直接切换、没有过程，现给 `::details-content` 加 `block-size` 0 → auto 的过渡（依赖 `interpolate-size`，不支持的浏览器保持瞬时展开）；默认脚注区与 `footnoteItems` 的自定义脚注区共用同一套样式。

  按主题声明 `color-scheme`：主题此前只切 CSS 变量，浏览器自己绘制的滚动条、表单控件、`<details>` marker、文本选择高亮在深色下仍是浅色。现随 `html[data-theme]` 同步 `color-scheme`，未挂主题时跟随系统偏好，与表格表头的兜底口径一致。

## 2.1.0

### Minor Changes

- 0b68029: 新增脚注渲染支持（markdown-it-footnote）：正文 `[^1]` 引用渲染为上标，文末自动生成脚注区与回链。脚注区默认收起，包进原生 `<details>`（`summary` 为展开/收起开关，无 JS）；开关文案新增 `footnoteLabel` 配置（组件 prop 与 `markdownFormat` 选项，默认 `'注释'`）。配套样式见 index.global.less。

### Patch Changes

- 修复块级 KaTeX 单行语法：`$$ ... $$` 在同一行闭合时现在会正确解析为 display 公式。此前只识别“单独一行 `$$`”的闭合方式，AI/接口输出常见的单行块级公式会被漏解析或原样显示；多行 `$$` 分隔与首行带内容的形式保持兼容。
- ae62361: Mermaid 全屏：当宿主不支持 Fullscreen API（VSCode 等 Electron webview、http 非安全上下文）时降级为 CSS 伪全屏（fixed 铺满视口），并支持 Esc / 再次点击按钮退出；原生全屏路径行为不变。
