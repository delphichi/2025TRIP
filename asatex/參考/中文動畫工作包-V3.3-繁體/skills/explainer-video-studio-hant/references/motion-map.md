# 视觉、配色、动效是三张表

风格回答“长什么样”；配色回答“颜色与材质怎么统一”；动效回答“信息怎么变化”。不能将150个动效变体说成150种完整美术风格。

本包风格目录继承今天八类方向，并增加网页产品展示入口。完整配色包含 `Look.tsx` 的8套演示配色与 `template/src/themes/palettes.json` 的8套模板配色；它们来自两套源结构，名称相同也不等于同一数值。`Ink Press` 是原模板默认外观，另有8套可选模板配色，见上游 manifest；本包不虚构更多模板种类。

动效索引：124张卡、150个变体、10类用途，固定到 `43bd349a136651865ecfa6ea1cf012f6e957d304`，数目由包内 cards/styles 数组实际计数。上游动态画廊后续可能变化；本包不承诺是最新版。所有远程动效未在本次逐一执行。

```sh
node scripts/search-shots.cjs "卡片"
node scripts/search-shots.cjs "type-and-filter"
node scripts/search-shots.cjs "camera" --json
```

搜索返回真实卡名、用途、变体和固定版本配方链接；下一步读卡全文，按“参考实现”找准确 demo，而不是仅凭名字重新猜一个动画。本地 HTML 图鉴支持筛选、直接在线播放与变体切换；默认按motion-selection.md给出三个动态候选。

| 解释任务 | 候选机制 | 选用检查 |
|---|---|---|
| 多项信息有序排列 | CardStack / card-stack | 卡片少而可读，已有卡片保留空间关系 |
| 概念层次或因果链 | DiagramCascadeBuild / canvas-materialize-moves | 连线关系真实，线领先目标节点 |
| 手绘强调 | MarkerUnderlineTitle、DrawSvgTrace | 用于关键词或路径，不让全文晃动 |
| 主标题让位内容 | TitleDemoteToLabel | 同一物体连续缩放位移，不反复重置 |
| 纸艺立起 | PopupBookRise | 可参考底边折起机制；需为当前内容制作独立素材 |
| 产品界面特写 | spotlight-hero-card / space-camera-moves | 产品截图清晰；镜头动完让字可读 |
| 状态或结果变化 | type-and-filter / product-card-progressive-assemble | 用真实前后状态；虚构界面常驻示意标记 |

部分已用过的旧组件位于 `_legacy`，在当前124张活动卡中未必可搜到；本包保留准确旧源码链接供按需研究。不能把搜索不到解释成组件从未存在，也不能默认旧组件在新环境仍直接运行。

准确旧来源：PopupBookRise 在 `demos/_legacy/ui-entrance/paper-craft-moves/PopupBookRise.tsx`；其他已用源码快照附在 `references/upstream/`。

HyperFrames 适配需重新建立确定性时间轴、素材加载等待、字体、字幕和声音。用固定种子与时间函数；不要依赖当前时钟、实时随机或逐次累积状态。适配后检查同一时间正向/反向定位后的对象状态一致，并人工核对像素差异。
