![电商运营资料库，按类目查询、单页下载、离线阅读。电商腿毛哥](assets/cover.png)

# <img alt="" src="assets/icon.svg" width="34"> 电商运营资料库

**[在线查看搜推手册](https://dstmg.github.io/ecom-ops-library/soutui/)**　·　[全部资料](https://dstmg.github.io/ecom-ops-library/)　·　[下载五页合集 ZIP](https://dstmg.github.io/ecom-ops-library/运营之旅电商资料库.zip)

下载合集后先解压，双击 `index.html`，用浏览器打开。无需安装插件，也不用启动服务器。

搜推速查按淘宝官方文档整理。搜索「面粉」「平铺」或「猫爬架」，看自己类目的选图要求。要看精选图和非精选图的原始案例，打开页面里的「对照原文」。

《电商运营实战手册》支持按章节阅读，也可以直接在首页搜索「销售额下滑」「利润」「复盘」打开对应工具。填写内容默认留在当前页面，可自行导出文本。

比如准备一组猫砂商品图，可以先搜「猫砂」看买家关心什么，再查宠物类目的选图要求。出图后，用图片检查和字号换算核对尺寸。

| 单页下载 | 能查什么 |
| --- | --- |
| [电商运营实战手册](https://dstmg.github.io/ecom-ops-library/单页下载/电商运营实战手册.zip) | 从执行者到操盘手。10 章文字版，按 7 类问题查原文，使用单品利润表、销售额下滑诊断树等 8 个工具。 |
| [淘宝搜推精选图速查](https://dstmg.github.io/ecom-ops-library/单页下载/淘宝搜推精选图速查.zip) | 13 个行业、45 个查询项，按类目看选图要点、拍摄建议与发布要求。此处为文字版。 |
| [豆包运营 · 买家问询](https://dstmg.github.io/ecom-ops-library/单页下载/豆包运营买家问询.zip) | 面粉、猫砂、止汗露三个样例，按属性查看买家问句，支持导入。 |
| [搜推图片规格检查](https://dstmg.github.io/ecom-ops-library/单页下载/搜推图片规格检查.zip) | 选中本地图片，检查比例、像素及文件大小。 |
| [主图营销字号换算](https://dstmg.github.io/ecom-ops-library/单页下载/主图营销字号换算.zip) | 输入主图尺寸，按短边估算建议字号。 |

单页 ZIP 解压后只有一份 HTML，可以单独保存。整包解压后，各页顶部的「全部资料」可返回目录。页面和工具支持离线使用，访问平台原文需要联网。

下载整个仓库后，从 [docs/index.html](docs/index.html) 打开本地目录。将 `docs/` 作为静态站点目录时，单页按钮可以直接下载 HTML。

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

3. 在仓库根目录运行 `python -X utf8 build.py`（Python 3.10 及以上，无第三方依赖）。生成的目录、单页、单页 ZIP 和合集在 `docs/`。新加的完整 HTML 保持原排版，可用浏览器后退返回目录。下架资料时同时检查旧输出目录，避免继续分发旧文件。
4. 断网验证资料独立打开、首页跳转及解压阅读。自动检查可用 Python 3.11 以上，安装 Playwright 和 Chromium 后运行 `python -X utf8 tests/preview.py docs --all`、`python -X utf8 tests/downloads.py docs` 和 `python -X utf8 tests/handbook.py docs`。

## 站点外的本地资料

完整版构建可在仓库外的附加数据目录中读取 `local-catalog.json`。条目沿用上面的格式，文件放在同级 `pages/英文短名.html`。在本地页的 body 开头预留 `<!--LIBRARY_NAV-->` 并内嵌 `assets/nav.css`，从目录进入时会显示同一套返回和切换控件。单独打开文件时隐藏合集导航。

默认构建不读取这些外部页面。附加资料会进入本机的下载包，分享之前请核对数据和素材范围。

## 来源与范围

维护者为[电商腿毛哥](https://github.com/dstmg)。代码使用 [MIT 许可](LICENSE)。请阅读[资料说明](NOTICE.md)与[问询数据说明](data/DATA_NOTICE.md)。第三方图片、完整问询快照和个人二维码未随示例版分发。平台标准可能更新，实际操作前请核对原文。
