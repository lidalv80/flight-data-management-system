# SD 仪表开发对照说明（图片映射 + 渲染与驱动逻辑）

本文档合并两部分内容：**`public/sd` 参考图与仪表 ID 对应关系**，以及**可验证 SD 还原**下的**渲染与驱动**开发逻辑，便于后续各页统一对照实现。

---

## 一、参考图与仪表 ID 对照

### 1.1 路径约定

- 物理目录：`项目根/public/sd/`
- 浏览器访问：`/sd/<文件名>`（Vite 对 `public` 的静态映射）

### 1.2 仪表 ↔ 图片（与代码一致）

项目内权威映射：`src/sd/sdReferenceConfig.js` 中的 `SD_REFERENCE_FILE_BY_ID`（还原页 `SDInstrumentRestoration.jsx` 以同名别名引用）与 `SD_INSTRUMENTS`。

`public/sd/README.txt` 为文字说明，若与下表或代码不一致，**以代码为准**。

| 仪表 ID | 界面英文名称 | 中文标签 | 图片文件名 |
|--------|----------------|----------|------------|
| ENGINE | ENGINE | 发动机 | `engine.png` |
| BLEED | BLEED | 引气 | `bleed.png` |
| CAB_PRESS | CAB PRESS | 座舱增压 | `cab_press.png` |
| ELEC | ELEC | 电源 | `elec.png` |
| HYD | HYD | 液压 | `hyd.png` |
| FUEL | FUEL | 燃油 | `fuel.png` |
| APU | APU | 辅助动力装置 | `apu.png` |
| COND | COND | 空调 | `cond.png` |
| DOOR_OXY | DOOR/OXY | 舱门氧气 | `door_oxy.png` |
| WHEEL | WHEEL | 起落架/轮 | `wheel.png` |
| F_CTL | F/CTL | 飞行操纵 | `f_ctl.png` |

### 1.3 目录中未绑定代码的图片

| 文件 | 说明 |
|------|------|
| `status.png` | 当前 **`SD_REFERENCE_FILE_BY_ID` 未引用**。若对应某一 SD 页，需在 `SD_INSTRUMENTS` 与 `sdReferenceConfig.js` 中补全后再参与开发与对照。 |

各页矢量 SD 顶栏「新窗口打开参考图」统一打开 `public/sd/ref-compare.html?file=…&title=…`（白名单 PNG），与 BLEED 行为一致。旧书签 `bleed-compare.html` 会重定向至上述地址。

### 1.4 核对 PNG 清单

开发前可在项目根执行：

`Get-ChildItem public/sd -Filter *.png`

期望至少包含上表 11 个文件名；多出的 PNG 应在本节补充说明用途。

---

## 二、可验证 SD 还原：目标含义

「可验证」在本项目中指：

1. **可追溯（Traceability）**  
   屏上每个可读元素（数值、颜色、闪烁、短划线、隐藏）都能说明：**依赖哪些业务 ID（如 A01557）→ 经何种译码/离散表 → 触发了研究报告中的哪条显示规则**。

2. **与规格一致（Spec conformance）**  
   `doc/A320 SD 仪表显示和驱动数据分析研究报告 2026-3-25.doc` 中对应章节的**显示逻辑**，应能映射到代码中的规则函数，并尽量用自动化用例覆盖；未覆盖项须在实现清单中显式标注。

3. **与参数表一致（Parameter conformance）**  
   `doc/贾鹏…附件1.xlsx` 工作表「参数汇总」中 **S 列（业务 ID）** 及 Label、LSB、Para Type 等字段，应在**注册表**中有唯一、可审计来源；避免在 UI 或规则中散落「魔法数」且与表不一致。

---

## 三、分层架构：渲染与驱动怎样做

目标是把**画图**与**算出来该画什么**分开，数据与规则可单测，界面层尽量薄。

```text
[记录 / 实时总线 / 模拟 HTTP]
        ↓
[按 Label 等组字 → 必要时 decodeFromWord + 注册表条目]
        ↓
[业务 ID 快照：params / timers（含“持续 × 秒”等时间结论）]
        ↓
[显示规则引擎：纯函数 applyXxxRules，只读研究报告语义]
        ↓
[呈现模型 ViewModel：颜色、文本、角度、可见性、闪烁标志]
        ↓
[React + SVG：仅根据 ViewModel 渲染，如 XxxSDDisplay.jsx]
```

### 3.1 各层职责简述

| 层级 | 职责 | 典型产物 |
|------|------|----------|
| **注册表（Registry）** | 从 xlsx 按业务 ID 抽取译码与元数据（Excel 行号、去重策略） | `scripts/build*Registry.mjs` → `src/sd/<页>/data/*Registry.json` |
| **译码（decode）** | 单字 / 位域 → 工程值或离散状态；与表 LSB、Bits、BNR/DIS 一致 | `decode.js`：`decodeFromWord`、`extractArincBits` 等 |
| **规则（rules）** | 输入 `params` + `timers`，输出「该怎么显示」的中间结果，**不写 DOM** | `rules/*Rules.js`：`applyXxxRules` |
| **呈现（presenter）** | 把规则输出转成 SVG 需要的数值（如指针角度、格式化字符串） | `presenter/*Presenter.js`：`buildXxxViewModel` |
| **视图（UI）** | 只消费 ViewModel；布局可对齐 `public/sd/*.png` | `src/components/sd/XxxSDDisplay.jsx` |

### 3.2 业务 ID 是共同语言

- 研究报告、Excel S 列、DMC 验证、前端内部状态，**优先统一用业务 ID（A0xxxx / S0xxxx 等）** 作为键。
- UI 组件**不要**直接绑「Label 号」等底层字段；由适配层把总线/回放数据填进 `params`。

### 3.3 时间相关逻辑

报告中常见「超过 N 秒 / N 分钟」：

- 在**独立的时间域/状态机**中计算，得到布尔或枚举，通过 **`timers`**（或等价字段）传入规则；
- **规则函数内避免 `setTimeout`**，便于单元测试与确定性回放。

### 3.4 两份主文档在开发中的分工

| 资产 | 作用 |
|------|------|
| 《A320 SD 仪表显示和驱动数据分析研究报告》**.doc** | **规则引擎的需求源**（显示什么颜色、何时闪烁、是否短划/隐藏） |
| 《…ARINC 429…附件1》.**xlsx**「参数汇总」 | **注册表与译码的验收源**（S 列业务 ID、Label、LSB、分辨率、类型） |

抽取章节文本、业务 ID 列表可与 ENGINE 页类似脚本化（见 `scripts/extractReport12Engine.mjs` 一类做法），按页扩展。

### 3.5 推荐落地顺序（新仪表页）

1. 在 doc + xlsx 中列出本页 **小节 × 业务 ID**，并标注 **同 ID 多行**时选用哪条（与 ENGINE 注册表去重策略一致）。  
2. **registry**：为该页业务 ID 集生成 JSON；**decode** 复用通用实现。  
3. **rules**：按研究报告拆函数，注释可标「报告章节/小节」。  
4. **presenter** + **XxxSDDisplay**：对齐 `public/sd` 对应 **png** 几何与量程。  
5. **Vitest**：译码用例 + 关键规则用例。  
6. **模拟数据**：在 `scripts/mockSdServer.mjs` 中扩展快照字段或增加路由，与 `VITE_SD_MOCK_API` 轮询对接。

### 3.6 风险与约定（跨页通用）

- **同一业务 ID 多行**：注册表必须写清选型规则（如优先 `EFIS` 含「SD-发动机」），并保留 **excelRow** 便于审计。  
- **单位与换算**：如燃油 lb/kg，须在 **规则或 presenter** 单一处统一，并与报告表述一致。  
- **无效 / SSM**：译码层产出 `valid`；短划线、隐藏等由规则统一处理，避免 SVG 层猜测。

---

## 四、当前仓库中的参考实现（ENGINE）

以下路径可作为其它页的「抄写模板」：

| 内容 | 路径 |
|------|------|
| 注册表构建 | `scripts/buildEngineRegistry.mjs` → `src/sd/engine/data/engineRegistry.json`；命令 `npm run build:engine-registry` |
| 注册表读取 | `src/sd/engine/registry.js` |
| 译码 | `src/sd/engine/decode.js` |
| 规则 | `src/sd/engine/rules/engineRules.js` |
| 呈现 | `src/sd/engine/presenter/enginePresenter.js` |
| 聚合导出 | `src/sd/engine/index.js` |
| 单测 | `src/sd/engine/__tests__/*.test.js`；命令 `npm test` |
| 视图 | `src/components/sd/EngineSDDisplay.jsx` + `EngineSDDisplay.css` |
| 页面接线与模拟拉数 | `src/pages/SDInstrumentRestoration.jsx`；开发环境 `VITE_SD_MOCK_API` 见 `.env.development` |
| 模拟服务端 | `scripts/mockSdServer.mjs`；命令 `npm run mock:sd`（端口占用时会顺延，见控制台提示） |

ENGINE 节选与 Excel 对照样例（方法论相同，可为他页复制）：

- `doc/研究报告_1.2_ENGINE页面_原文摘录.md`
- `doc/研究报告_1.2_ENGINE页面_参数Excel对照.md`

### 4.1 SD 通用区（31 章）与多页底栏

报告中的 **TAT / SAT / UTC / GW** 等常与多页底部条共用逻辑。后续可抽 **`sd/common`**（footer / 永久数据）供 ENGINE、BLEED、FUEL 等共用，避免重复规则与重复译码绑定。

---

## 五、相关资产索引

- `doc/A320 SD 仪表显示和驱动数据分析研究报告 2026-3-25.doc`：各页显示逻辑与业务 ID  
- `doc/贾鹏---0324---A320 各系统计算机ARINC 429 (SD 仪表还原-验证参数） 2026-03-24 (附件1).xlsx`：参数汇总（S 列为业务 ID）  
- 本节为**总览**；单页详尽摘录与 Excel 逐行对照可按页追加独立 `doc/*.md`

---

*使用方式提要：选定仪表 ID → 打开 `public/sd` 同名参考图 → 按第三节分层实现「译码 → 规则 → ViewModel → SVG」→ 用报告与 xlsx 做交叉验证；图片对照见第一节。*
