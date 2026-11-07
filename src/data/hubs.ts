import type { Hub } from "@/lib/types";

export const hubs: Hub[] = [
  {
    slug: "chat-editors",
    title: "Chat & transcript AI video editors",
    titleZh: "对话式/文稿式 AI 剪辑",
    keyword: "edit video with chat",
    keywordZh: "用对话剪视频",
    intro:
      "Editors where you type what you want (\"cut the ums\", \"make it vertical\", \"tighten the intro\") and the AI applies the edit to a real timeline or transcript you can still adjust by hand.",
    introZh: "输入你想要的修改（如“去掉口头禅”“改成竖屏”），AI 直接在时间线或文稿上执行，你仍可手动微调。",
    faq: [
      { q: "What is a chat video editor?", a: "An editor that takes natural-language instructions and turns them into timeline edits — cuts, captions, reframes — instead of requiring every action by hand.", qZh: "什么是对话式视频剪辑器？", aZh: "用自然语言下指令，由 AI 转成剪切、字幕、画幅重构等时间线操作的剪辑器。" },
      { q: "Can I export a chat-edited timeline to Premiere or Resolve?", a: "Some can. Filter by export format below; only formats confirmed on the vendor's own page are shown.", qZh: "对话剪辑的时间线能导出到 Premiere 或达芬奇吗？", aZh: "部分可以。用下方“导出”筛选；只显示官网确认过的格式。" },
      { q: "Which ones can an external agent drive?", a: "Look for the MCP or API control-surface badge. Descript, Kapwing, Cardboard and Eddie list MCP access on their official pages.", qZh: "哪些能被外部 Agent 调用？", aZh: "看 MCP 或 API 标记。Descript、Kapwing、Cardboard、Eddie 官网写明支持 MCP。" },
    ],
  },
  {
    slug: "agent-native-editors",
    title: "Agent-native video editors",
    titleZh: "Agent 原生剪辑器",
    keyword: "AI video editor for agents",
    keywordZh: "给 Agent 用的视频剪辑器",
    intro:
      "Editors built so that an AI agent — Claude Code, Codex, Cursor, ChatGPT — can read and change the timeline directly, usually over MCP, with a human-visible editor for review.",
    introZh: "专为 Claude Code、Codex、Cursor 等 Agent 直接读写时间线而设计的剪辑器，通常通过 MCP，并保留可视化界面供人审阅。",
    faq: [
      { q: "How is this different from a chat editor?", a: "Chat editors embed their own assistant. Agent-native editors expose the timeline to your agent of choice, so the same agent can also write code, fetch assets, or run renders.", qZh: "和对话式剪辑器有何区别？", aZh: "对话式剪辑器内置自家助手；Agent 原生剪辑器把时间线开放给你自己的 Agent，同一个 Agent 还能写代码、取素材、跑渲染。" },
      { q: "Are any open source?", a: "Yes — several (OpenCut, WeftCut, Palmier Pro, Diffusion Studio) publish source on GitHub. Use the Open source filter.", qZh: "有开源的吗？", aZh: "有，OpenCut、WeftCut、Palmier Pro、Diffusion Studio 等在 GitHub 开源，可用“开源”筛选。" },
    ],
  },
  {
    slug: "mcp-servers",
    title: "Video editing MCP servers",
    titleZh: "剪辑 MCP 服务器",
    keyword: "video editing MCP server",
    keywordZh: "视频剪辑 MCP 服务器",
    intro:
      "MCP servers that let an AI agent operate Premiere Pro, DaVinci Resolve, CapCut, FFmpeg or a cloud editing API through typed tool calls.",
    introZh: "让 AI Agent 通过 MCP 工具调用操作 Premiere、达芬奇、剪映/CapCut、FFmpeg 或云端剪辑 API 的服务器。",
    faq: [
      { q: "Is there an MCP server for Premiere Pro?", a: "Yes. adb-mcp (community, MIT) drives Premiere through a UXP plugin; Jumper and Eddie also list Premiere-related MCP access. None is made by Adobe.", qZh: "Premiere 有 MCP 服务器吗？", aZh: "有。社区项目 adb-mcp（MIT）通过 UXP 插件控制 Premiere；Jumper、Eddie 也列出相关 MCP。均非 Adobe 官方。" },
      { q: "Is there one for DaVinci Resolve?", a: "davinci-resolve-mcp (MIT) uses Resolve Studio's official scripting API.", qZh: "达芬奇呢？", aZh: "davinci-resolve-mcp（MIT）基于 Resolve Studio 官方脚本接口。" },
      { q: "Hosted or local?", a: "Both exist: Shotstack, Kapwing and Eddie host remote MCP endpoints; FFmpeg MCP, Kinocut and the Resolve server run locally. Use the Hosting filter.", qZh: "云端还是本地？", aZh: "两种都有：Shotstack、Kapwing、Eddie 提供远程 MCP；FFmpeg MCP、Kinocut、达芬奇 MCP 在本地运行。" },
    ],
  },
  {
    slug: "agent-skills",
    title: "Video skills for Claude Code, Codex & Cursor",
    titleZh: "编程 Agent 视频技能",
    keyword: "Claude Code video editing skill",
    keywordZh: "Claude Code 视频剪辑技能",
    intro:
      "Installable skills and CLI toolkits that teach a coding agent to transcribe, cut, caption and render footage on your machine.",
    introZh: "可安装的技能包与命令行工具，让编程 Agent 在本机完成转写、剪切、字幕和渲染。",
    faq: [
      { q: "What does a video skill do?", a: "It gives the agent instructions and helper scripts (usually FFmpeg + Whisper based) so it can turn a folder of footage into a cut without a GUI.", qZh: "视频技能能做什么？", aZh: "为 Agent 提供说明和辅助脚本（多基于 FFmpeg + Whisper），无需图形界面即可把素材剪成片。" },
      { q: "Do they need API keys?", a: "Several run fully local; some optionally call model APIs. Check each tool page.", qZh: "需要 API 密钥吗？", aZh: "部分完全本地运行，部分可选调用模型 API，详见工具页。" },
    ],
  },
  {
    slug: "code-frameworks",
    title: "Programmatic video frameworks",
    titleZh: "程序化视频框架",
    keyword: "programmatic video framework",
    keywordZh: "程序化视频框架",
    intro:
      "Libraries where the video is code — React, HTML, TypeScript, Python or JSON — which makes them the natural output format for an agent that writes software.",
    introZh: "用 React、HTML、TypeScript、Python 或 JSON 写视频的框架，天然适合会写代码的 Agent。",
    faq: [
      { q: "Remotion or HyperFrames?", a: "Remotion uses React and has a source-available license; HyperFrames uses HTML and is Apache-2.0 with an official agent skill. Compare them side by side on the compare page.", qZh: "Remotion 还是 HyperFrames？", aZh: "Remotion 基于 React，源码可见许可；HyperFrames 基于 HTML，Apache-2.0，自带官方 Agent 技能。可在对比页查看。" },
      { q: "Can these edit existing footage?", a: "Yes for MoviePy and Editly (cuts, concat, captions); Remotion and HyperFrames are better at composing new motion around footage.", qZh: "能剪现有素材吗？", aZh: "MoviePy、Editly 可以（剪切、拼接、字幕）；Remotion、HyperFrames 更擅长围绕素材合成动效。" },
    ],
  },
  {
    slug: "video-apis",
    title: "Video editing APIs & SDKs",
    titleZh: "视频编辑 API 与 SDK",
    keyword: "video editing API",
    keywordZh: "视频编辑 API",
    intro:
      "Cloud render APIs, embeddable editor SDKs and video-understanding APIs that a backend or agent can call to build edits at scale.",
    introZh: "云端渲染 API、可嵌入的编辑器 SDK 和视频理解 API，供后端或 Agent 规模化生成剪辑。",
    faq: [
      { q: "Which video APIs have an MCP server?", a: "Shotstack, JSON2Video, Creatomate, Rendley and Twelve Labs list MCP on their official pages.", qZh: "哪些视频 API 有 MCP？", aZh: "Shotstack、JSON2Video、Creatomate、Rendley、Twelve Labs 官网列出 MCP。" },
      { q: "Why is API pricing often blank?", a: "Most pricing pages render prices in JavaScript; we only show a pricing model when the official page text confirms it.", qZh: "为什么 API 价格常为空？", aZh: "多数价格页用 JavaScript 渲染；只有官网文本确认时才显示。" },
    ],
  },
  {
    slug: "nle-plugins",
    title: "AI assistants for Premiere, Resolve & Final Cut",
    titleZh: "Premiere/达芬奇/FCP AI 插件",
    keyword: "AI plugin for Premiere Pro",
    keywordZh: "Premiere AI 插件",
    intro:
      "Plugins, panels and companion apps that automate work inside a professional NLE — silence cuts, multicam, captions, selects — or hand an AI rough cut back as XML.",
    introZh: "在专业剪辑软件中自动化去静音、多机位、字幕、选素材的插件与配套应用，或把 AI 粗剪以 XML 交回剪辑软件。",
    faq: [
      { q: "Which AI tools export to Premiere Pro?", a: "Filter Export formats by Premiere XML or → Premiere. Gling, TimeBolt, Recut, Cardboard, OpusClip and auto-editor confirm Premiere export on their own pages.", qZh: "哪些 AI 工具能导出到 Premiere？", aZh: "在“导出”里选 Premiere XML 或写入 Premiere。Gling、TimeBolt、Recut、Cardboard、OpusClip、auto-editor 官网确认支持。" },
      { q: "Do these work in DaVinci Resolve?", a: "AutoCut, FireCut and Simon Says list Resolve plugins or extensions; others export timelines Resolve can import.", qZh: "支持达芬奇吗？", aZh: "AutoCut、FireCut、Simon Says 提供达芬奇插件，其他工具导出达芬奇可导入的时间线。" },
    ],
  },
  {
    slug: "silence-cutters",
    title: "Silence & filler removal / automated rough cut",
    titleZh: "去静音与自动粗剪",
    keyword: "remove silence from video automatically",
    keywordZh: "自动去除视频静音",
    intro:
      "Tools that detect silences, filler words and bad takes and produce a jump-cut rough edit in seconds, often as an editable NLE timeline.",
    introZh: "自动识别静音、口头禅和废镜头，几秒生成跳剪粗剪，常可导出为可编辑的剪辑工程。",
    faq: [
      { q: "Free option?", a: "auto-editor is free and open source (Unlicense) and exports to Premiere, Resolve and Final Cut.", qZh: "有免费的吗？", aZh: "auto-editor 免费开源（Unlicense），可导出到 Premiere、达芬奇、Final Cut。" },
      { q: "Can an agent run them?", a: "auto-editor is a CLI with an agent skill; TimeBolt lists MCP. Others are GUI-first.", qZh: "Agent 能调用吗？", aZh: "auto-editor 是命令行并提供 Agent 技能；TimeBolt 列出 MCP；其余以图形界面为主。" },
    ],
  },
  {
    slug: "captions-shorts",
    title: "Auto captions, clipping & reframe",
    titleZh: "自动字幕·切片·横转竖",
    keyword: "AI clip long video into shorts",
    keywordZh: "AI 长视频切短视频",
    intro:
      "Autopilot tools that turn a long video, podcast or stream into captioned, reframed vertical clips — many now with APIs and MCP servers for agents.",
    introZh: "把长视频、播客、直播自动切成带字幕的竖屏短片的工具，很多已提供 API 和 MCP。",
    faq: [
      { q: "Which clipping tools have an API?", a: "OpusClip, Vizard, Submagic, Klap, Reap, Choppity and Wisecut list an API on their official pages.", qZh: "哪些切片工具有 API？", aZh: "OpusClip、Vizard、Submagic、Klap、Reap、Choppity、Wisecut 官网列出 API。" },
      { q: "Which have a free plan?", a: "Use the Free tier filter — it only includes tools whose pricing page states a free plan.", qZh: "哪些有免费档？", aZh: "用“免费档”筛选，只包含价格页明确写有免费方案的工具。" },
    ],
  },
  {
    slug: "prompt-to-video",
    title: "Prompt-to-video agents (B-roll + voice-over)",
    titleZh: "提示词成片 Agent",
    keyword: "AI video agent from script",
    keywordZh: "脚本生成视频 Agent",
    intro:
      "Agents that take a prompt, script, URL or slides and assemble a full edit — scenes, B-roll, voice-over and captions — that you then refine.",
    introZh: "输入提示词、脚本、链接或幻灯片，自动组装镜头、B-roll、旁白和字幕的成片 Agent。",
    faq: [
      { q: "Are these editors or generators?", a: "Both: they generate a first cut, then expose an editor or chat to refine it. For in-shot pixel edits see Generative editing.", qZh: "这些是剪辑器还是生成器？", aZh: "兼有：先生成初剪，再用编辑器或对话细修。画面内修改请看“生成式视频编辑”。" },
    ],
  },
  {
    slug: "generative-edit",
    title: "Generative video editing (in-shot edits)",
    titleZh: "生成式视频编辑",
    keyword: "edit video with AI prompt",
    keywordZh: "用提示词修改视频画面",
    intro:
      "Models and apps that change what is inside a shot — remove objects, relight, new angle, extend a clip — from a text prompt, without masks or keyframes.",
    introZh: "用文字提示修改镜头内容——移除物体、重打光、换机位、延长片段——无需蒙版或关键帧。",
    faq: [
      { q: "Which are available by API?", a: "Runway Aleph and Pika list API access; Pika and Kling list MCP servers for agents.", qZh: "哪些提供 API？", aZh: "Runway Aleph、Pika 提供 API；Pika 与可灵列出面向 Agent 的 MCP。" },
    ],
  },
];
