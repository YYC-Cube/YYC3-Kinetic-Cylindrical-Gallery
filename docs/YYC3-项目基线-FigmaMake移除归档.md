---
file: YYC3-项目基线-FigmaMake移除归档.md
title: YYC³ 项目基线 — FigmaMake 移除归档
description: 仓库 .figma/ 平台目录移除记录与关键内容归档 — 站点配置、生命周期脚本、依赖别名与构建接入
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: archived
tags: [archive, figma-make, baseline, migration]
category: general
language: zh-CN
audience: developers
complexity: basic
---

# YYC³ 项目基线 — FigmaMake 移除归档

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 1. 移除说明

- 移除目录：`.figma/`（Figma Make 平台集成：生命周期脚本、站点配置、构建别名）
- 移除日期：2026-12-24（项目：YYC3-Kinetic-Cylindrical-Gallery）
- 原因：项目已脱离 Figma Make 平台工作流，本地构建（`pnpm run build`）与 CI 不再依赖 `.figma/`；关键配置迁出并由本文档留档。
- 配置承接：
  - `.figma/make/site.json` → `site.config.json`（构建期 `siteConfiguration` 来源）
  - `.figma/make/migrated-package-aliases.json` → `package-aliases.config.json`（构建/测试期 `packageAliases` 来源，如存在）
  - 构建配置中的导入路径已更新；其余平台脚本与配置在本文档归档后删除

## 2. 站点配置（`site.config.json` 原文）

```json
{
  "description": "This web application allows users to upload and edit images with stylish glassmorphism effects, enhancing visual appeal and user experience.",
  "robots": {
    "index": false
  },
  "accessibility": {
    "addBypassLinks": false,
    "ignoreReducedMotion": false
  }
}
```

## 3. 生命周期脚本（已移除）

### analyze-routes

```bash
#!/usr/bin/env bash
set -euo pipefail

exec figma-analyze routes "$@"
```

### deploy

```bash
#!/usr/bin/env bash
set -euo pipefail
pnpm run build
figma make deploy --build-dir dist
```

### deploy-preview

```bash
#!/usr/bin/env bash
set -euo pipefail
# Build in development mode to emit sourcemaps.
pnpm run build --mode development
figma make deploy-preview --build-dir dist
```

### dev

```bash
#!/usr/bin/env bash
set -euo pipefail

pnpm run dev
```

### format

```bash
#!/usr/bin/env bash
set -euo pipefail

pnpm run format -- "$@"
```

### install

```bash
#!/usr/bin/env bash
set -euo pipefail

pnpm install --ignore-scripts --prefer-offline --no-frozen-lockfile
```

### langserver

```bash
#!/usr/bin/env bash
set -euo pipefail
exec pnpm dlx --package=@vtsls/language-server@^0.3.0 vtsls --stdio
```

## 4. 平台配置与依赖别名

- `deploy.json`：```json
{
  "adapter": "static"
}
```
- `dev.json`（监听语义）：installOn: [ "package.json" ]；restartOn: [ ".figma/make/source-path-aliases.json" ]

`migrated-package-aliases.json` 已迁至 `package-aliases.config.json`，原文如下：

```json
{
  "@radix-ui/react-accordion@1.2.3": "radix-ui-react-accordion-1.2.3",
  "@radix-ui/react-alert-dialog@1.1.6": "radix-ui-react-alert-dialog-1.1.6",
  "@radix-ui/react-aspect-ratio@1.1.2": "radix-ui-react-aspect-ratio-1.1.2",
  "@radix-ui/react-avatar@1.1.3": "radix-ui-react-avatar-1.1.3",
  "@radix-ui/react-checkbox@1.1.4": "radix-ui-react-checkbox-1.1.4",
  "@radix-ui/react-collapsible@1.1.3": "radix-ui-react-collapsible-1.1.3",
  "@radix-ui/react-context-menu@2.2.6": "radix-ui-react-context-menu-2.2.6",
  "@radix-ui/react-dialog@1.1.6": "radix-ui-react-dialog-1.1.6",
  "@radix-ui/react-dropdown-menu@2.1.6": "radix-ui-react-dropdown-menu-2.1.6",
  "@radix-ui/react-hover-card@1.1.6": "radix-ui-react-hover-card-1.1.6",
  "@radix-ui/react-label@2.1.2": "radix-ui-react-label-2.1.2",
  "@radix-ui/react-menubar@1.1.6": "radix-ui-react-menubar-1.1.6",
  "@radix-ui/react-navigation-menu@1.2.5": "radix-ui-react-navigation-menu-1.2.5",
  "@radix-ui/react-popover@1.1.6": "radix-ui-react-popover-1.1.6",
  "@radix-ui/react-progress@1.1.2": "radix-ui-react-progress-1.1.2",
  "@radix-ui/react-radio-group@1.2.3": "radix-ui-react-radio-group-1.2.3",
  "@radix-ui/react-scroll-area@1.2.3": "radix-ui-react-scroll-area-1.2.3",
  "@radix-ui/react-select@2.1.6": "radix-ui-react-select-2.1.6",
  "@radix-ui/react-separator@1.1.2": "radix-ui-react-separator-1.1.2",
  "@radix-ui/react-slider@1.2.3": "radix-ui-react-slider-1.2.3",
  "@radix-ui/react-slot@1.1.2": "radix-ui-react-slot-1.1.2",
  "@radix-ui/react-switch@1.1.3": "radix-ui-react-switch-1.1.3",
  "@radix-ui/react-tabs@1.1.3": "radix-ui-react-tabs-1.1.3",
  "@radix-ui/react-toggle-group@1.1.2": "radix-ui-react-toggle-group-1.1.2",
  "@radix-ui/react-toggle@1.1.2": "radix-ui-react-toggle-1.1.2",
  "@radix-ui/react-tooltip@1.1.8": "radix-ui-react-tooltip-1.1.8",
  "class-variance-authority@0.7.1": "class-variance-authority-0.7.1",
  "cmdk@1.1.1": "cmdk-1.1.1",
  "embla-carousel-react@8.6.0": "embla-carousel-react-8.6.0",
  "input-otp@1.4.2": "input-otp-1.4.2",
  "lucide-react@0.487.0": "lucide-react-0.487.0",
  "next-themes@0.4.6": "next-themes-0.4.6",
  "react-day-picker@8.10.1": "react-day-picker-8.10.1",
  "react-hook-form@7.55.0": "react-hook-form-7.55.0",
  "react-resizable-panels@2.1.7": "react-resizable-panels-2.1.7",
  "recharts@2.15.2": "recharts-2.15.2",
  "sonner@2.0.3": "sonner-2.0.3",
  "vaul@1.1.2": "vaul-1.1.2"
}
```

原 `.figma/backup/package.json` 为 Figma Make 模板包（`@figma/my-make-file`）备份，随目录移除；项目 `package.json` 现由本仓维护。

## 5. 接入变更

- 新增 `site.config.json`（内容见上）
- 涉及导入更新的文件：`vite.figma.config.ts`

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：.figma/ 移除，关键内容归档并记录配置承接 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
