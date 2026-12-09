# AGENTS.md · 南仔的 AI 实验室工作约定

> 任何新对话接手本项目时，先读这份文件即可进入状态。
> 仓库：ooLiuXiaoyan/my-web-index · 线上：https://aigo.qizhentech.cn/ · 本地预览 `npm run dev`

## 项目是什么

VitePress 技术博客「南仔的 AI 实验室」，主人称「南仔」（工程师）。内容定位：把快速迭代的技术沉淀成体系——AI 智能体框架、厂商生态与工程实战。

## 目录结构

- `docs/` — 全部站点内容（推送只提交这个目录）
- `docs/series/<专栏>/` — 系列文章，文件名带序号（01-xxx.md），`index.md` 是专栏目录页
- `docs/.vitepress/config.mts` — 导航与侧边栏（新文章必须登记）
- `docs/.vitepress/theme/` — 自定义主题（MyLayout.vue、custom.css、BookmarkPanel、ThemeBg、lightbox、visitor）
- `docs/public/bg/` — 背景主题 SVG
- `docs/changelog.md` — 更新日志，每次改动必记，版本号 v{major}.{minor}.{patch}

## 专栏现状

- `agent-harness`：理论篇 01–05 + 番外（05b Dify）+ 实战篇 06–08
- `knowledge-base`、`desktop-ai` 等其他专栏见目录页
- 两套分类坐标系：横向三梯队（完整产品级/构造器·SDK/平台类，04 篇）× 纵向三层（市场/底座/引擎，06 篇）——内容涉及选型时保持一致，04/06 各有一张拼合矩阵图

## 推送上线（两种模式）

1. **南仔说「推送」→ 立即执行**；没说就不要 push
2. 定时任务每天 20:00 自动检查推送（无改动跳过）

手动推送流程：

```bash
git add docs/ && git commit -m "vX.Y.Z: 改动摘要" && git push origin main
sleep 100
curl -s "https://api.github.com/repos/ooLiuXiaoyan/my-web-index/actions/runs?per_page=1"  # 确认 conclusion=success
curl -s "https://aigo.qizhentech.cn/<改动页面>" | grep -c "<特征文本>"                    # 抽查线上生效
```

- **只提交 `docs/`**。根目录的 `.image_gen_*`、`harness-layers*/`、`wallpaper_*.png`、`.github/workflows/temp/` 等临时文件永不提交
- 根目录文件（如本文件）的改动不在定时任务的 `git add docs/` 范围内，需手动 `git add AGENTS.md` 一并提交
- 提交信息前缀用新版本号，changelog 同步加条目
- 部署完成标志：GitHub Actions `conclusion: success`，再 curl 抽查线上页面

## 验证方法（无头浏览器截图）

```bash
# 起临时服务器（用完必须 TaskStop，不得留后台）
npm run dev -- --port 5173 --host 127.0.0.1
# 截图（浅色模式加 &scheme=light，背景主题加 &bg=paper）
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --hide-scrollbars \
  --window-size=1280,3200 --virtual-time-budget=15000 \
  --screenshot="$TEMP/x.png" "http://127.0.0.1:5173/<页面路径>?scheme=light"
# 长页面用 numpy 找色带定位图的 y 坐标，再 PIL 裁切查看
```

- 最终回复前：停 dev server、`npm run build` 必须通过
- 新增/修改 SVG 图必须截图验证：文字不压线、不出框、深色模式可见、右侧不溢出

## SVG 图经验（踩过的坑）

- 落在页面背景上的文字用 `style="fill:var(--vp-c-text-1)"`（固定深色 + 白描边在深色模式会隐形）
- 浅色卡片内的文字用固定 `#1a1a1a` / `#3c4043`，说明文字 `#5F6368`
- CJK 文字宽度按 ≈ font-size px/字 预留，宁宽勿窄
- 每个产品/概念独立成框，不合并 chip（南仔明确要求过）
- 架构图从下往上画：基础设施在最下层，逐层向上到应用
- 对比、分层、流程类内容默认配图（南仔的长期偏好）

## 主题系统

- **登录门禁**：`theme/auth.ts`（策略配置）+ `LoginGate.vue`（界面）。前端口令门禁，防爬虫不防黑客；改密码 = 换 salt + 重算 SHA-256 哈希（方法见 auth.ts 注释），默认值不可沿用
- 背景主题：`docs/public/bg/*.svg`（宣纸/远山/竹影/云水/星空）+ `flower-girl.jpg`（AI 淡彩插画）
- 新增背景三步：写 SVG → `ThemeBg.vue` 的 themes 数组加条目 → `custom.css` 加 `--bg-img` 变量和 `.tbg-<id>` 缩略图；深色底图（如星空）需单独调罩纱 `--bg-tint`
- 书签系统、图片灯箱、访客统计都在 theme/ 下，改样式先看 custom.css 尾部

## 视觉与排版偏好

- **整体气质**：清爽干净、有趣味、内容科学有序（建站初心）；近年偏好古风清雅，但正文可读性永远优先于装饰
- **三层模型固定配色**（全站一致，换色必须全站同步）：
  - 市场层：橙 `#E8710A` / 浅底 `#FEF7E0`，强调文字 `#8a4b00`
  - 底座层：蓝 `#1A73E8` / 浅底 `#E8F0FE`
  - 引擎层：紫 `#9333EA` / 浅底 `#F3E8FD`
  - 列头/中性：灰 `#F1F3F4` / 描边 `#5F6368`，空位用 `#9AA0A6` 的「—」
- **盒子语言**：圆角 rx 8–12、白底 `#ffffff` + 层色描边 1.3px、层级色带 1.2px、左侧层标签加粗描边 1.5px
- **图中文字**：标题 15px/600、框内 12–13px、说明 11.5px；图注用主题变量适配深浅色
- **图片体验**：正文图片必须可点击放大（灯箱已实现）；大图提供足够分辨率
- **图标语言**：可爱 + 科技感（ favicon 风格为标杆），不要实验室烧瓶类意象
- **排版**：系列目录按「理论篇/实战篇」分组；文章内表格优先于长段落枚举

## 写作风格

- 中文，直白有判断，敢下结论；类比要俗（发动机/整车厂/4S 店）
- 文章间互相咬合：新概念在首次出现的篇目定义，其他篇引用链接，不重复展开
- 事实性内容必须查证，不确定就标注「未验证」；参考来源列在文末
