# Kinetic Cylindrical Gallery — YYC3-Kinetic-Cylindrical-Gallery

![YYC³ Family Banner](public/yyc3-family.png)

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

**中文** | [English](#english)

[![CI](https://github.com/YYC-Cube/YYC3-Kinetic-Cylindrical-Gallery/actions/workflows/ci.yml/badge.svg)](https://github.com/YYC-Cube/YYC3-Kinetic-Cylindrical-Gallery/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](package.json)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Three.js](https://img.shields.io/badge/Three.js-r178-049EF4?logo=threedotjs&logoColor=white)](https://threejs.org)
[![Tested with Vitest](https://img.shields.io/badge/tested_with-Vitest_5-729b1b?logo=vitest&logoColor=white)](tests/smoke.test.ts)
[![Contributing](https://img.shields.io/badge/contributions-welcome-orange)](CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/code_of_conduct-required-red)](CODE_OF_CONDUCT.md)
[![Security Policy](https://img.shields.io/badge/security-policy-blueviolet)](SECURITY.md)
[![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)](./vitest.config.ts) <!-- yyc3:coverage-badge -->

Kinetic Cylindrical Gallery 是一个基于原生 Three.js 的动态圆柱展示橱窗：主显示圆柱 + 环绕跑马灯条带，支持本地图片上传替换贴图、OrbitControls 相机漫游、网格/坐标轴辅助线与逐轴动画速度控制。React 19 + Vite 8 + Tailwind CSS 4，不使用 react-three-fiber。Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

## 🌍 设计语言 · Design Language

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包 / Installable YYC³ self-developed i18n package：

```bash
npm i @yyc3/i18n-core
```

> @yyc3/i18n-core 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。
>
> @yyc3/i18n-core is the i18n infrastructure layer of the YYC³ (YanYuCloudCube) intelligent application chain, providing multilingual support, AI translation and MCP protocol integration. It is not only an independent i18n framework, but also a concrete implementation of the YYC³ "Five-High, Five-Standard, Five-Transformation, Five-Dimension" core philosophy in the internationalization domain.

## 特性

- **原生 Three.js 场景**（`src/app/components/webgl/`）：`KineticScene` 手动管理 WebGLRenderer 渲染循环，`DisplayCylinder` 与 `MarqueeStrip` 分别构建贴图圆柱与条带几何，含网格、坐标轴与三色灯光。
- **贴图管理**（`src/app/hooks/useTextureManager.js`）：默认贴图来自固定 CDN（imagekit.io），可上传本地图片即时替换 display / marquee 贴图，支持一键重置与加载态。
- **OrbitControls 相机**：拖拽平移/缩放，实时相机信息回传 `CameraConfigOverlay` 展示。
- **动画速度控制**（`ControlPanel`）：display 与 marquee 旋转速度可独立调节。
- **Radix UI + Tailwind 全套 UI 组件**（`src/app/components/ui/`）：accordion/dialog/drawer/select 等 50+ 组件。
- **上传即所见**：本地 `FileReader` blob 贴图，无任何服务端上传。

## 快速开始

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

## 架构

```mermaid
flowchart LR
    A["index.html #root → src/main.tsx"] --> B["src/app/App.tsx 布局与覆盖层"]
    B --> C["components/webgl/KineticScene.jsx"]
    C --> D["DisplayCylinder + MarqueeStrip"]
    B --> E["hooks/useTextureManager.js 贴图状态"]
    B --> F["ui 覆盖层：上传/相机/控制面板"]
```

| 模块 | 职责 |
| --- | --- |
| `index.html` | 挂载点（`#root`），全屏高度样式 |
| `src/main.tsx` | React 19 入口，挂载 `src/app/App.tsx` |
| `src/app/App.tsx` | 布局、上传/相机/控制面板覆盖层、加载态 |
| `src/app/components/webgl/` | Three.js 场景与几何（KineticScene / DisplayCylinder / MarqueeStrip） |
| `src/app/hooks/useTextureManager.js` | 贴图加载、替换、重置与动画速度状态 |
| `src/app/components/ui/` | Radix UI + Tailwind 组件库与浮层面板 |
| `src/app/data/defaultImages.js` | 默认贴图 URL 与相机/场景配置 |
| `tests/smoke.test.ts` | 基线冒烟测试（挂载点与包名校验） |

## 安全与隐私

- 无账号、无后端、无追踪；上传的图片仅以 blob 形式驻留浏览器内存。
- 默认贴图从固定 CDN（imagekit.io）读取，不涉及用户数据。
- 仓库 robots 设置 `index: false`；本地改动不会离开浏览器。

## 文档

<!-- yyc3:dev-docs -->
> 📘 开发者文档：[目录索引](./docs/yyc3-kinetic-cylindrical-gallery/README.md) · [架构说明](./docs/yyc3-kinetic-cylindrical-gallery/yyc3-kinetic-cylindrical-gallery-架构说明.md) · [快速开始与构建测试](./docs/yyc3-kinetic-cylindrical-gallery/yyc3-kinetic-cylindrical-gallery-快速开始-构建测试.md) · [发布运维与 FAQ](./docs/yyc3-kinetic-cylindrical-gallery/yyc3-kinetic-cylindrical-gallery-发布运维-FAQ.md) · [文档总索引](./docs/README.md)


| 文档 | 说明 |
| --- | --- |
| [English](#english) | English README |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 贡献指南 |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | 社区行为准则 |
| [SECURITY.md](SECURITY.md) | 安全政策 |
| [src/app/Attributions.md](src/app/Attributions.md) | 资源归属说明 |
| [docs/logs](docs/logs) | 会话日志 |

## 许可证

MIT — 见 [LICENSE](LICENSE)。

---

## English

Kinetic Cylindrical Gallery is a vanilla Three.js kinetic display window: a textured display cylinder plus an orbiting marquee strip, with local image upload to replace textures, OrbitControls camera roaming, grid/axis helpers, and per-axis animation speed control. React 19 + Vite 8 + Tailwind CSS 4, without react-three-fiber. Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

### Features

- **Vanilla Three.js scene** (`src/app/components/webgl/`): `KineticScene` hand-manages the WebGLRenderer render loop; `DisplayCylinder` and `MarqueeStrip` build the textured cylinder and strip geometry, with a grid, axes and three-color lighting.
- **Texture management** (`src/app/hooks/useTextureManager.js`): default textures come from a fixed CDN (imagekit.io); upload local images to replace the display / marquee textures instantly, with one-click reset and loading states.
- **OrbitControls camera**: drag to pan/zoom; live camera info feeds the `CameraConfigOverlay`.
- **Animation speed control** (`ControlPanel`): display and marquee rotation speeds are independently adjustable.
- **Full Radix UI + Tailwind kit** (`src/app/components/ui/`): 50+ components including accordion/dialog/drawer/select.
- **Local upload, instant preview**: local `FileReader` blob textures — nothing is ever uploaded to a server.

### Quick Start

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

### Architecture

```mermaid
flowchart LR
    A["index.html #root → src/main.tsx"] --> B["src/app/App.tsx layout & overlays"]
    B --> C["components/webgl/KineticScene.jsx"]
    C --> D["DisplayCylinder + MarqueeStrip"]
    B --> E["hooks/useTextureManager.js texture state"]
    B --> F["ui overlays: upload/camera/control panel"]
```

### Security / Privacy

- No accounts, no backend, no tracking; uploaded images live only as blobs in browser memory.
- Default textures are fetched from a fixed CDN (imagekit.io) and involve no user data.
- robots is set to `index: false`; local edits never leave the browser.

### License

MIT — see [LICENSE](LICENSE).

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
