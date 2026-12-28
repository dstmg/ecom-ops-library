![电商运营资料库，按类目查询、单页下载、离线阅读。电商腿毛哥](assets/cover.png)

# <img alt="" src="assets/icon.svg" width="34"> 电商运营资料库

**[搜推素材](https://dstmg.github.io/ecom-ops-library/soutui/)**　·　**[猜你喜欢](https://dstmg.github.io/ecom-ops-library/guesslike/)**　·　[搜索主图规范](https://dstmg.github.io/ecom-ops-library/type/)　·　[千牛图文榜](https://dstmg.github.io/ecom-ops-library/ranking/)　·　[全部 10 份资料](https://dstmg.github.io/ecom-ops-library/)　·　[下载离线合集 ZIP](https://github.com/dstmg/ecom-ops-library/releases/download/v1.0.6/ecom-ops-library.zip)

[基础素材规范](https://dstmg.github.io/ecom-ops-library/galaxy/)收录银河素材中心的白底图、透明图、场景图、场景长图。四份官方 PNG 原图和案例完整保留，支持按原尺寸查看。离线使用请下载搜推单页或合集。银河上传规格与搜推图文发布要求分别查阅。

搜「猫爬架」可以查到两份手册。搜推页左栏看精选图，右栏看非精选图。猜你喜欢页并排看优质、B 级和 C 级，保留原表每组的说明。两套标注各有出处，不能直接换算为商品审核结果。

搜推的 45 个查询项均有类目对照提示和发布前自查。「复制作图要求」可把选图要点、反例、示例、自查和原文链接发给美工或 AI。自查项是整理建议。点「检查图片规格」可在本机核对比例、像素和文件大小，单页离线也能用。

在搜推的「发布与复盘」或猜你喜欢的案例上方，展开「千牛素材中心」，可以查入口、缺素材商品筛选、催审、申诉、数据查看和主图测试。原文入口附手册日期，实际额度请核对当前商品的发布器。

| 单页下载 | 能查什么 | 内容 |
| --- | --- | --- |
| [淘宝搜推精选图速查](https://github.com/dstmg/ecom-ops-library/releases/download/v1.0.6/soutui.zip) | 按类目对照精选图和非精选图，查发布额度、组图要求和复盘方法。 | 45 项查询 · 2,823 张文档图 |
| [猜你喜欢 · 行业素材对照](https://github.com/dstmg/ecom-ops-library/releases/download/v1.0.6/guesslike.zip) | 按行业对照优质、B 级、C 级原图，查种草素材入口和状态。 | 17 个行业名称 · 145 张原图 |
| [电商运营实战手册](https://dstmg.github.io/ecom-ops-library/单页下载/电商运营实战手册.zip) | 从执行者到操盘手。按章节学习，查经营问题，填写复盘表。 | 10 章 · 8 个实战工具 |
| [豆包运营 · 买家问询](https://dstmg.github.io/ecom-ops-library/单页下载/豆包运营买家问询.zip) | 按三级类目查买家问句和商品属性，保留来源标签。 | 2,425 个类目 · 142,647 条保留问句 |
| [万相台 AI 无界投放手册](https://dstmg.github.io/ecom-ops-library/单页下载/万相台%20AI%20无界投放手册.zip) | 按推广场景查出价、预算和归因，试算保本 ROI。 | 15 章 · 3 个工具 |
| [达摩盘人群运营手册](https://dstmg.github.io/ecom-ops-library/单页下载/达摩盘人群运营手册.zip) | 查人群标签、圈选步骤、推送路径和人群包体检。 | 13 章 · 1 个工具 |
| [数据驱动决策：市场分析到落地执行的闭环策略](https://dstmg.github.io/ecom-ops-library/单页下载/数据驱动决策·市场分析到落地执行的闭环策略.zip) | 按分支查市场分析、竞品定位、蓝海选品和作业。公开版略去后台等截图。 | 5 个分支 · 609 个节点 · 5 张示意图 |
| [搜推图片规格检查](https://dstmg.github.io/ecom-ops-library/单页下载/搜推图片规格检查.zip) | 检查一组图片的比例、像素和文件大小，图片留在本机。 | 每组 3 至 9 张 |
| [淘宝搜索主图规范指南](https://github.com/dstmg/ecom-ops-library/releases/download/v1.0.6/search-guide.zip) | 看优质图和反例、换算营销字号、找后台修改入口。保留原文件名「主图营销字号换算.html」。 | 7 张案例图 · 4 张操作图 |
| [千牛搜推图文榜](https://github.com/dstmg/ecom-ops-library/releases/download/v1.0.6/ranking.zip) | 2026 年 12 月 7 至 13 日榜单，12 月 28 日采集。按类目看标题、封面、热度和配图张数。 | 45 个类目 · 2,238 条图文 |

单页 ZIP 解压后，直接打开里面的 HTML。整套离线阅读请解压合集后打开 `index.html`。在线版按需加载图片，离线版已内嵌图片。原文链接需要联网。完整源码下载后也可从 docs/index.html 浏览，请保留同级 media 目录。

## 增加一份资料

1. 使用能独立离线打开的完整 HTML，将图片、脚本和样式内嵌。确认来源、署名和分享范围后，把文件保存为 `pages/英文短名.html`。
2. 在 [catalog.json](catalog.json) 数组末尾增加一项。短名与源文件名一致，中文文件名用于下载。下面用一份自编手册示范。

```json
{
  "id": "photo-notes",
  "name": "商品拍摄清单",
  "filename": "商品拍摄清单.html",
  "category": "运营手册",
  "description": "拍摄前检查场景、机位和道具。",
  "detail": "拍摄准备",
  "tags": ["道具", "场景", "拍摄"],
  "icon": "page"
}
```

3. 使用 Python 3.10 及以上，在仓库根目录运行 `python -X utf8 build.py` 即可生成 dist 目录下的单页、单页 ZIP 和整包。附加 `--web` 参数同时生成在线版 docs。保留 docs/media 中已校验的图档。发布新版本时更新 build.py 的 RELEASE 地址，将搜推、猜你喜欢、搜索主图和整包对应的 ZIP 分别作为 soutui.zip、guesslike.zip、search-guide.zip 和 ecom-ops-library.zip 发布。
4. 使用 Python 3.11 及以上，安装 Playwright 和 Chromium 后，运行以下命令检查类目、案例、下载和离线使用。

```sh
python -X utf8 build.py --web
python -X utf8 tests/preview.py docs --all
python -X utf8 tests/downloads.py dist
python -X utf8 tests/handbook.py docs
python -X utf8 tests/about.py docs dist
```

## 2026-12-28 搜推资料复查

- 在「食品生鲜 → 粮油调味、速食、干货与烘焙」点「只看 12 月粮油速食图例」，对照 19 张正例和 8 张反例。[淘宝原文](https://alidocs.dingtalk.com/i/nodes/MNDoBb60VLYDGNPyt5Gz2mapJlemrZQ3)中 28 个图片位置含一张重复图。视频保留在线入口，离线版提供拍法摘要。
- 服饰时尚、淘宝大穿搭、天猫大穿搭的说明更新了劣质 AI 生成问题。看实物一致性和画面是否合理，不据此推断所有 AI 图的审核结果。
- 「官方文档」共 28 份核心文档和 37 个相关入口，含 14 份行业小课堂 PDF 和 3 份专项视频规范直达链接。关联资料需联网，部分可能要求登录。图数按原文件去重，不含未收录的后台操作截图。

## 来源与范围

由[电商腿毛哥](https://github.com/dstmg)整理。新增程序代码使用 [MIT 许可](LICENSE)。外部手册、第三方图片和历史问询数据的权利归各自权利人。外部收集资料的原作者及转载范围尚待核实。请阅读[资料说明](NOTICE.md)和[问询数据说明](data/DATA_NOTICE.md)。

公开版导图保留 609 个节点和 5 张示意图，省略 46 张后台、表格和商品页等附件。点击资料库首页或任一单页右上角的「关于作者」，可查看整理说明、个人微信和公众号，离线也可打开。未包含自动搜推素材插件代码。

千牛搜推图文榜为单周快照，非实时榜单。上榜不代表官方精选或成交表现。图文、缩略图和发布者信息来自千牛，权利归原权利人，项目代码许可不涵盖这些内容。原图链接需联网。
