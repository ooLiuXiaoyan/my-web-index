# -*- coding: utf-8 -*-
"""生成《01 · 智能体基础设施架构》的整体架构概览 SVG（自下而上分层）。

输出：docs/series/architecture/assets/overall-architecture.svg
调整结构：改 BANDS 数据后重跑本脚本即可。
"""

W = 1400                 # 画布宽
BAND_PAD_X = 24          # 色带内左右留白
BAND_TITLE_H = 40        # 色带标题区高
GROUP_GAP = 16
GROUP_PAD = 12
GROUP_TITLE_H = 30
ITEM_H = 46
ITEM_GAP = 8
BAND_BOTTOM_PAD = 16
ARROW_GAP = 64           # 色带之间的箭头区高度
TOP_PAD = 24
BOTTOM_PAD = 24

# 自下而上定义（列表第一个是画布最底部）
BANDS = [
    {
        "name": "🔷 基础设施层 · Infrastructure",
        "rows": 2,
        "fill": "#e3f2fd", "stroke": "#1976d2", "item_fill": "#ffffff",
        "arrow_label": "提供算力与运行环境",
        "groups": [
            ("⚙️ 虚拟化层", [
                ("🐳", "Docker · 容器运行时"), ("☸️", "Kubernetes · 容器编排"),
                ("🏗️", "Istio · 服务网格"), ("📊", "Prometheus · 监控集群"),
            ]),
            ("🌐 网络基础设施", [
                ("🔄", "负载均衡 LB / SLB"), ("🔒", "防火墙 Firewall / WAF"),
                ("🌐", "CDN · 边缘节点"), ("🔗", "专线 / VPN 专用网络"),
            ]),
            ("🖥️ 硬件资源", [
                ("🖥️", "物理服务器 Bare Metal"), ("☁️", "云服务器 ECS / GCP / Azure"),
                ("📦", "容器节点 K8s Nodes"), ("💾", "存储阵列 NAS / SAN / SSD"),
            ]),
        ],
    },
    {
        "name": "🟢 平台软件层 · Platform",
        "rows": 2,
        "fill": "#e8f5e9", "stroke": "#388e3c", "item_fill": "#ffffff",
        "arrow_label": "提供数据存储与中间件",
        "groups": [
            ("🗄️ 数据存储", [
                ("🐘", "PostgreSQL · 关系型"), ("🍃", "MongoDB · 文档库"),
                ("⚡", "Redis · 缓存 / MQ"), ("🔍", "Elasticsearch · 搜索"),
            ]),
            ("🔧 中间件", [
                ("📨", "RabbitMQ · 消息队列"), ("🌊", "Kafka · 流处理"),
                ("⚙️", "etcd · 配置中心"), ("🔄", "Nginx · 反向代理"),
            ]),
            ("🚀 DevOps 工具链", [
                ("🔀", "GitLab CI · 持续集成"), ("📦", "Harbor · 镜像仓库"),
                ("📋", "ArgoCD · GitOps 部署"), ("🔍", "Grafana · 可观测性"),
            ]),
        ],
    },
    {
        "name": "🟡 AI / 大模型层 · AI Models",
        "rows": 3,
        "fill": "#fff8e1", "stroke": "#f57c00", "item_fill": "#ffffff",
        "arrow_label": "提供模型与检索能力",
        "groups": [
            ("🧠 大模型提供商", [
                ("🤖", "Claude · Anthropic"), ("⭐", "GPT · OpenAI"),
                ("🌙", "Gemini · Google"), ("🦙", "LLaMA · Meta"),
                ("💎", "DeepSeek · 深度求索"), ("🔥", "Qwen · 阿里通义"),
            ]),
            ("⚡ 模型基础设施", [
                ("🎮", "AI 加速计算 GPU 集群"), ("⚙️", "vLLM · 推理引擎"),
                ("🔧", "Triton · 模型服务"), ("📊", "MLflow · 模型管理"),
            ]),
            ("📐 向量数据库", [
                ("🔍", "Pinecone · 向量检索"), ("🐍", "Milvus · 开源向量 DB"),
                ("⚡", "pgvector · PG 扩展"), ("🏠", "Weaviate · AI 原生"),
            ]),
        ],
    },
    {
        "name": "🟣 服务层 · Services",
        "rows": 3,
        "fill": "#f3e5f5", "stroke": "#7b1fa2", "item_fill": "#ffffff",
        "arrow_label": "提供业务与搜索服务",
        "groups": [
            ("🔍 搜索服务 Search", [
                ("🌐", "Google Search · 谷歌"), ("🔎", "Bing Search · 必应"),
                ("🤝", "SerpAPI · 聚合搜索"), ("📚", "Tavily · AI 搜索"),
                ("🔬", "Brave Search · 隐私"), ("🏢", "Exa · 神经网络搜索"),
            ]),
            ("🚪 API 网关", [
                ("⚡", "Kong · 开源网关"), ("☁️", "AWS API Gateway"),
                ("🌐", "Nginx Plus · 企业版"), ("🔗", "GraphQL · 联邦网关"),
            ]),
            ("🔩 微服务", [
                ("👤", "用户服务 User"), ("🔐", "认证服务 Auth"),
                ("💬", "对话服务 Chat"), ("📄", "文档服务 Doc"),
                ("🔔", "通知服务 Notification"),
            ]),
        ],
    },
    {
        "name": "🟠 接入层 · Access",
        "rows": 3,
        "fill": "#fbe9e7", "stroke": "#e64a19", "item_fill": "#ffffff",
        "arrow_label": "承接用户请求",
        "groups": [
            ("📱 渠道 Channels", [
                ("💻", "Web 端 React / Vue"), ("📱", "移动端 iOS / Android"),
                ("💬", "微信生态 小程序 / 公众号"), ("🤖", "Slack · 工作区集成"),
                ("📧", "Email · 邮件渠道"), ("🔌", "WebSocket · 实时通信"),
            ]),
            ("🌉 网关 Gateway", [
                ("🛡️", "WAF · Web 应用防火墙"), ("⚖️", "Rate Limiter · 限流器"),
                ("🔑", "Auth Gateway · 认证网关"), ("📡", "WebSocket GW · 长连接"),
            ]),
        ],
    },
    {
        "name": "🔴 应用层 · Applications",
        "rows": 4,
        "fill": "#ffebee", "stroke": "#c62828", "item_fill": "#ffffff",
        "arrow_label": None,  # 最顶层，无向上箭头
        "groups": [
            ("🎯 Skills 技能", [
                ("📝", "代码生成 Code Generation"), ("🔍", "代码审查 Code Review"),
                ("🧪", "测试生成 Test Generation"), ("📊", "数据分析 Data Analysis"),
                ("🌐", "网络搜索 Web Search"), ("📄", "文档问答 Doc Q&A"),
                ("🔧", "运维技能 DevOps"), ("🎨", "设计辅助 UI Design"),
            ]),
            ("🤖 Agents 智能体", [
                ("👨‍💻", "编程助手 Coding Agent"), ("🔬", "研究助手 Research Agent"),
                ("📈", "分析助手 Analysis Agent"), ("🎓", "教学助手 Tutor Agent"),
            ]),
        ],
    },
]


def esc(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def band_height(band) -> int:
    rows = band["rows"]
    return (
        BAND_TITLE_H
        + GROUP_PAD
        + GROUP_TITLE_H
        + rows * ITEM_H
        + (rows - 1) * ITEM_GAP
        + GROUP_PAD
        + BAND_BOTTOM_PAD
    )


def group_cols(band):
    """每个组按色带行数分栏：ceil(条目数 / 行数) 列"""
    rows = band["rows"]
    return [max(1, -(-len(items) // rows)) for _, items in band["groups"]]


def render() -> str:
    heights = [band_height(b) for b in BANDS]
    total_h = TOP_PAD + sum(heights) + ARROW_GAP * (len(BANDS) - 1) + BOTTOM_PAD

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{total_h}" viewBox="0 0 {W} {total_h}" '
        f'role="img" aria-label="智能体基础设施六层架构图，自下而上：基础设施层、平台软件层、AI大模型层、服务层、接入层、应用层" '
        f'style="max-width:100%;height:auto">',
        '<defs><marker id="arch-arrow" markerWidth="10" markerHeight="10" refX="7" refY="3" '
        'orient="auto" markerUnits="strokeWidth">'
        '<path d="M0,0 L7,3 L0,6 Z" fill="#64748b"/></marker></defs>',
        f'<rect x="0" y="0" width="{W}" height="{total_h}" rx="16" fill="#ffffff"/>',
    ]

    # 自下而上布局：先算每个色带的 y（从底部往上）
    y = total_h - BOTTOM_PAD
    band_tops = []
    for i, band in enumerate(BANDS):
        h = heights[i]
        y -= h
        band_tops.append((y, h))
        y -= ARROW_GAP

    inner_w = W - 2 * BAND_PAD_X

    for i, band in enumerate(BANDS):
        top, h = band_tops[i]
        stroke = band["stroke"]
        # 色带底框
        parts.append(
            f'<rect x="{BAND_PAD_X - 8}" y="{top}" width="{inner_w + 16}" height="{h}" rx="14" '
            f'fill="{band["fill"]}" stroke="{stroke}" stroke-width="2.5"/>'
        )
        # 色带标题
        parts.append(
            f'<text x="{BAND_PAD_X + 8}" y="{top + 27}" font-size="17" font-weight="700" '
            f'fill="{stroke}" font-family="inherit">{esc(band["name"])}</text>'
        )

        # 组框：按行数分栏，条目列优先（先填满一列再换列），消除组内空白
        groups = band["groups"]
        rows = band["rows"]
        cols_list = group_cols(band)
        n = len(groups)
        total_cols = sum(cols_list)
        item_w = (inner_w - GROUP_GAP * (n - 1) - 2 * GROUP_PAD * n) / total_cols
        gx = BAND_PAD_X
        gy = top + BAND_TITLE_H
        gh = h - BAND_TITLE_H - BAND_BOTTOM_PAD
        for (title, items), ncols in zip(groups, cols_list):
            gw = ncols * item_w + 2 * GROUP_PAD
            parts.append(
                f'<rect x="{gx:.1f}" y="{gy}" width="{gw:.1f}" height="{gh}" rx="10" '
                f'fill="rgba(255,255,255,0.55)" stroke="{stroke}" stroke-width="1.2" stroke-opacity="0.45"/>'
            )
            parts.append(
                f'<text x="{gx + GROUP_PAD:.1f}" y="{gy + 21}" font-size="13.5" font-weight="700" '
                f'fill="#334155" font-family="inherit">{esc(title)}</text>'
            )
            for idx, (emoji, label) in enumerate(items):
                col = idx // rows
                row = idx % rows
                ix = gx + GROUP_PAD + col * item_w
                iy = gy + GROUP_TITLE_H + 2 + row * (ITEM_H + ITEM_GAP)
                parts.append(
                    f'<rect x="{ix:.1f}" y="{iy}" width="{item_w:.1f}" height="{ITEM_H}" rx="8" '
                    f'fill="{band["item_fill"]}" stroke="{stroke}" stroke-width="1" stroke-opacity="0.35"/>'
                )
                parts.append(
                    f'<text x="{ix + 12:.1f}" y="{iy + ITEM_H / 2 + 1:.1f}" '
                    f'font-size="13" fill="#1e293b" dominant-baseline="middle" font-family="inherit">'
                    f'{esc(emoji)}&#160;{esc(label)}</text>'
                )
            gx += gw + GROUP_GAP

        # 色带之间的向上箭头（除最顶层）
        if band["arrow_label"]:
            arrow_y2 = top - 10                     # 箭头终点（上一层色带底部）
            arrow_y1 = top - ARROW_GAP + 10         # 箭头起点（本层色带顶部上方）
            cx = W / 2
            parts.append(
                f'<line x1="{cx}" y1="{arrow_y1}" x2="{cx}" y2="{arrow_y2}" '
                f'stroke="#64748b" stroke-width="2.5" marker-end="url(#arch-arrow)"/>'
            )
            # 箭头标签：白底小胶囊
            label = band["arrow_label"]
            lw = len(label) * 13 + 24
            ly = (arrow_y1 + arrow_y2) / 2
            parts.append(
                f'<rect x="{cx - lw / 2:.1f}" y="{ly - 12:.1f}" width="{lw}" height="24" rx="12" '
                f'fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>'
            )
            parts.append(
                f'<text x="{cx}" y="{ly + 1:.1f}" font-size="12" fill="#475569" '
                f'text-anchor="middle" dominant-baseline="middle" font-family="inherit">{esc(label)}</text>'
            )

    parts.append("</svg>")
    return "\n".join(parts)


if __name__ == "__main__":
    svg = render()
    out = "docs/series/architecture/assets/overall-architecture.svg"
    import os
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write(svg)
    print(f"written: {out} ({len(svg)} bytes)")
