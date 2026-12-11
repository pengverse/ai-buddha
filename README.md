# 🏮 AI 心灯

> 用东方智慧，陪伴现代人看见自己、看懂事情、走回生活。

## 📌 产品总纲
详细的产品架构、运营模型与合规底座，请参阅：`docs/01_产品设计总纲.md`。

## 📁 项目结构 (技术视角)

```text
xindeng/
├── app/                     # Next.js 页面与 API
├── components/              # UI 组件
│   └── home/
│       └── XindengBackdrop.tsx  # 背景水印
├── knowledge/               # 心灯语料库
│   ├── 01_问心/             # 看见自己
│   ├── 02_问道/             # 看懂事情
│   └── 03_问路/             # 走回生活
├── lib/                     # 核心逻辑（四大支柱）
│   ├── safety-guard.ts      # 支柱一：安全合规
│   ├── prompts.ts           # 支柱二：人格表达
│   ├── router.ts            # 支柱三：路由逻辑
│   ├── cultivation-profile.ts # 支柱四：记忆数据
│   └── intent.ts            # 意图识别
└── public/                  # 静态资源（音频、图片）
    ├── audio/zen-bg.mp3     # 背景音乐
    ├── 莲花.svg             # 莲花图标
    └── xindeng-bg.png       # 背景底图