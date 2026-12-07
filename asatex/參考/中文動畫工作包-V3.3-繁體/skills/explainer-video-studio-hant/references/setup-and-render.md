# 环境、空白工程与分段渲染

使用者不需手写代码，由 Agent 执行检查与配置。Codex 需要本地文件及命令执行能力；普通聊天上传 ZIP 不保证有渲染环境。可自动处理的依赖由 Agent 处理；需要登录、授权或安装器操作时，只给当前的一步，例如“现在请在弹出的窗口点‘允许’，完成后告诉我”，不要一次抛出整套命令让新手自学。

## 从已确认的当前段开始

先按 [制作流程](workflow.md) 完成资料分析、时长估算、三组风格与主要动效选择，以及当前段分镜 / 字幕确认。环境诊断可提前进行，当前段的详细制作应等确认。每个工程最多 60 秒；完整内容更长时，每段建独立轻量工程，沿用统一风格配置并共享运行环境；先读 [资源复用](resource-management.md)。

```sh
node scripts/init-project.cjs /视频项目/segment-01 --duration 15 --workspace /视频项目
cd /视频项目/segment-01
npm run setup
npm run doctor
```

示例 15 秒只是空白工程长度，应换为当前段已确认的时长，不能超过 60 秒。初始化只复制轻量运行脚本、依赖锁、工作表及空白 HTML / GSAP 画布；完整字体放入工作区共享素材库，工程引用一份；不附旧成片、角色、音轨或剧情，已有目录拒绝覆盖。

Agent 依据已选风格和主要动效编写 HTML / SVG 与时间轴，填写 `screen-text.source.json`。按事实和实际素材制作，不把空白画布导出冒充成片。环境与依赖先验证，再告诉用户具体可以完成什么。

固定版本 HyperFrames 0.8.181、GSAP 3.14.2、opencc-js 1.4.2；完整依赖见锁文件。Node 要求 ≥22，另需 Chrome / Chromium。首次 `npm run setup` 会在共享池执行一次 `npm ci`，通常需联网；已有锁文件一致的环境可用 `npm run setup -- --reuse-from /已有工程` 绑定。后续工程只链接到这一份工具，不复制、不重新安装；找不到浏览器时由 Agent 配置 `HYPERFRAMES_BROWSER_PATH`。其他平台未实机认证。

## 旁白与显示字幕分离

1. 根据确认分镜填写 `narration.json` 的 id、text、captions、start 与 voice / rate。text 和 captions 保留原标点，captions 拼接必须与 text 严格相同；原始短句与分镜中最终显示短句逐条对应。
2. 用同工作区共用的 Python 虚拟环境安装 `requirements-audio.txt`，运行 `python3 synthesize.py` 生成源 MP3 与词边界；脚本仅复用输入和输出指纹完全一致的已生成片段，改稿或音色变化会重做对应片段。配音服务需联网；不可用时使用授权录音并重建字幕时间。普通话声音不因显示繁体而改变。
3. 运行 `python3 build_audio.py`。输入、母带与字幕源均未变化时复用母带，仍核对声音槽位与文字；构建器根据下一段起点检查溢出与重叠，不裁词；混音后输出原字形、原标点的 `captions.source.json`。
4. `prepare-text.cjs` 统一转换目标字形、去普通字幕标点、保留必要数值符号，生成 `captions.json` 及 `subtitles.srt`，保留原 start / end。具体规则见 [文字与字幕](text-language.md)；不能手动改源字幕来绕过原稿校验。
5. 用实测声音重新核对总时长、句尾留白和分镜。若超出已确认预算或 60 秒，回到拆分 / 改稿确认，再同步 project.json、根 HTML 与时间轴，不能先强行渲染。
6. 可用 `python3 synthesize_sfx.py` 生成轻提示音，由 Agent 按实际动作混音，再检查峰值。外部声音核验随源文件分发的许可。

## 预览、当前段与验收

先制作约 10 秒的真实有声预览（当前段不足 10 秒就用全段），提醒用户播放并确认字幕、声音和动作。预览确认后完成当前段；不顺带生成全部后续段。

```sh
npm run check
npm run render
npm run verify
```

`check` / `render` 先生成显示文字，检查受控字幕及单工程时长，再调用 HyperFrames。空内容或缺少承诺的音轨时应失败，不能以关掉检查代替修复。`verify` 检查实际视频元数据、削波、资源与可重复定位，人工复核范围见 [验收](verification.md)。每个新版本须完整完成这些检查；输入、成片和参数未变且已有有效证据时不反复重跑。用 `npm run status` 核对证据有效性，按 [资源复用](resource-management.md) 打包源工程，交付后提醒用户选下一段或修改当前段。

产品页面采集保留 `capture-page.cjs`，见 [产品路线](product-video.md)。重导图鉴 JPG 可用 `node scripts/export-gallery.cjs /已安装依赖的项目目录`；图鉴图不能冒充最终视频。

## 安装与迁移

无需安装也可让 Agent 直接读本 Skill 的 SKILL.md。工作包根目录的 `node install.cjs /项目目录` 复制到该项目的 .agents/skills，拒绝覆盖。简繁版本使用不同 Skill 名，可同时安装；同一视频只选一个默认字形。

其他支持本地文件和终端的 AI 工具可读取相同 SKILL.md 并使用 Node 工程；浏览、图像生成和配音能力取决于目标环境，未逐一认证。

直接采用 Shotcraft 原 TSX / Ink Press 时另建 Remotion 工程，读准确模板、组件及 imports，检查引擎许可，同时遵守当前段确认和 60 秒上限。TSX 不能直接塞入 HyperFrames；本包不含完整 Remotion 模板，也不承诺全部动效已移植。
