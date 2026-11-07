"""Draw the localized homepage walkthrough using Pillow and system Noto fonts."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
im = Image.new('RGB', (1280, 800), '#0b0b10')
d = ImageDraw.Draw(im)
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
BOLD = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
def text(x, y, value, size=24, color='#eeeef4', bold=False):
    d.text((x, y), value, font=ImageFont.truetype(BOLD if bold else FONT, size), fill=color)
def box(coords, fill='#17171f', outline='#30303e', radius=16):
    d.rounded_rectangle(coords, radius=radius, fill=fill, outline=outline, width=2)
def check(x, y):
    box((x,y,x+26,y+26), '#a78bfa', '#a78bfa', 6)
    d.line([(x+6,y+13),(x+11,y+19),(x+21,y+7)],fill='#11111a',width=3)

# Localized site chrome.
d.rectangle((0,0,1280,74), fill='#111117')
box((26,22,54,50), '#a78bfa', '#a78bfa', 6)
text(68,19,'FrameStack',26,bold=True)
text(330,21,'工具',23); text(423,21,'分类',23); text(516,21,'对比',23)
text(609,21,'提交工具',23); text(1158,21,'简体中文',20,color='#b8b8c8')
text(32,94,'找到合适的剪辑工具，逐项核对官网证据',32,bold=True)
text(32,146,'选择分类 → 筛选控制方式 → 打开工具查看原文',23,color='#a6a6ba')

for x, n, title, subtitle in [(32,'01','选择分类','从你的剪辑任务开始'),(448,'02','勾选 MCP','只看支持该控制方式的工具'),(864,'03','查看证据','每个已核验属性都有出处')]:
    text(x,205,n,26,color='#b9a1ff',bold=True)
    text(x+51,202,title,28,bold=True)
    text(x,250,subtitle,22,color='#aaaabd')
    box((x,298,x+384,745), '#111118')
    d.line((x+1,350,x+383,350),fill='#30303e',width=2)
    for i in range(3):
        d.ellipse((x+17+i*18,319,x+25+i*18,327),fill='#6c6087' if i==0 else '#41414f')
    text(x+92,309,'工具目录 · 使用演示',19,color='#aaaabd')

x=32
text(x+22,373,'按分类浏览',26,bold=True)
text(x+22,420,'你想完成什么任务？',21,color='#aaaabd')
for y,title,desc,active in [(471,'对话式视频剪辑','用自然语言描述剪辑需求',False),(557,'视频剪辑 MCP 服务','连接助手，调用剪辑工具',True),(643,'自动粗剪与静音移除','快速整理采访素材',False)]:
    box((x+18,y,x+366,y+72), '#262035' if active else '#1b1b24', '#a78bfa' if active else '#30303e',10)
    text(x+32,y+7,title,23,bold=True)
    text(x+32,y+40,desc,18,color='#b7b3c8')

x=448
text(x+22,373,'按属性筛选',26,bold=True)
text(x+22,420,'控制方式',21,color='#aaaabd')
check(x+24,470); text(x+66,463,'MCP',24,bold=True)
for y,label in [(519,'API 接口'),(568,'命令行'),(617,'桌面应用')]:
    box((x+24,y,x+50,y+26),'#16161e','#606075',6)
    text(x+66,y-6,label,23,color='#aaaabd')
box((x+20,679,x+364,725),'#262035','#a78bfa',10)
text(x+38,686,'已筛选：支持 MCP 的工具',21,color='#d5c7ff')

x=864
text(x+22,373,'工具详情',26,bold=True)
text(x+22,420,'Eddie AI',27,bold=True)
check(x+24,475); text(x+66,469,'MCP · 已核验',23,color='#d5c7ff')
box((x+20,526,x+364,655),'#1c1a27','#514165',10)
text(x+36,540,'证据示例',19,color='#baa2f5')
# A localized illustrative explanation, explicitly labeled as such.
text(x+36,578,'通过 MCP 连接 AI 助手，',22)
text(x+36,612,'调用工具完成视频剪辑。',22)
text(x+22,668,'演示说明 · 实际证据保留原文',18,color='#aaaabd')
text(x+22,707,'查看官网来源 ↗',21,color='#b9a1ff')
text(32,762,'使用流程示意 · 工具能力以详情页的官网证据为准',18,color='#8e8eaa')
im.save(ROOT / 'public/how-to-zh.webp', 'WEBP', quality=95, method=6)
