# 方盒工具箱

[打开网站](https://upent-toolbox.lldwyy.chatgpt.site/) · [下载该公开版本的源码及离线模型](https://upent-toolbox.lldwyy.chatgpt.site/toolbox-source.zip)

24 个工具归入文档与图片、文本与数据、开发与编码、网络与接口、日常工具。按 Ctrl K 或 ⌘ K 搜索，只有一个结果时可按 Enter 打开。点星标收藏，右上角可导出设置。

## 本机使用

下载并解压源码包，在解压目录运行以下命令，然后打开 <http://127.0.0.1:8080/>。静态资源已随包提供，无需安装前端依赖。仅在本机监听。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

- PDF 工作台按需加载两个模块。页面整理支持合并、拆分、排序、旋转与导出。其余五项共用编辑模块。切换模块前请导出结果。
- 要在没有本地服务器时断网使用 PDF，分别下载页面整理和编辑与 OCR 两份独立 HTML。下载时请等本地引擎就绪。离线包不包含导入的文档。
- 原版式修订保留原内容并添加 REVISION 标记图层。正文重排生成新稿。加密或已签名文件不支持。原文件请自行保留。
- 本地 OCR 支持简体中文、日文、英文、中英和日英混合。模型和渲染资源随包提供。识别结果请人工复核。
- API 调试和网络查询会向所选服务发送请求，可能受到浏览器跨域限制。请勿发送生产密钥、有效令牌或敏感数据。资源监测报告为发布时快照。
- 收藏和设置保存在当前浏览器。不同域名间不会自动同步。设置备份为明文 JSON，请妥善保管。
- 模拟数据带样本标记，只供测试，不能作为地址、身份或财务证明。商业发票只用于真实交易。

## 部署与测试

将 .assetsignore 中列明的静态资源部署到 HTTPS 站点，保持目录结构和文件名，保留 PDF 模型及许可文件。下载源码按钮链接到上面的公开快照。自行发布新版本时可替换该链接。

运行 `node tests/regression.cjs` 检查目录、数据校验、PDF 引擎和资源完整性。可选测试见 tests/pdf-advanced-runtime.cjs 和 tests/pdf-browser.cjs 文件头。

PDF 依赖包括 pdf-lib 1.17.1、PDF.js 5.6.205、Tesseract.js-core 7.0.0 和 tessdata_fast。预构建资源无需重新打包。重建脚本见 scripts 目录。中日文模型校验值见 pdf/advanced-assets/languages.json。

图标、PDF 组件、字体及 OCR 模型的许可分别见 licenses.txt、pdf/pdf-licenses.txt、pdf/advanced-assets/licenses.txt。下载包仅包含当前版本的运行文件、源码、测试及说明，不含仓库历史、平台凭据或使用者数据。
