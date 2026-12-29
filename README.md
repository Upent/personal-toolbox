# personal-toolbox · V1.0 RC3.1

私人在线工具箱，使用原生 HTML/CSS/JavaScript，托管于 Cloudflare Workers 静态资源服务。
当前为发布候选版；尚未完成端到端验收。

## 使用与维护
- 访问网站需通过已配置的 Cloudflare Access 身份验证。
- 地址数据是虚构测试资料；模拟账单固定带 SAMPLE 标识，不用于真实住址、身份或金融证明。商业发票仅填写实际交易。
- API 调试及 DNS 请求由浏览器发往所选外部服务；没有服务端代理。勿提交生产密钥、有效 JWT 或敏感域名。
- 配置备份为未加密 JSON，导入会覆盖对应本地设置；API 收藏默认不备份。
- GitHub main 更新触发 Cloudflare 部署（须查看部署状态确认）。.assetsignore 仅发布明确列出的站点和 PDF 工作台静态资源。
- 资源监测每周二日本时间 08:17 计划执行，也可从 Actions 手动运行。首次无报告属于尚未运行；页面文字变化不等于免费政策变化。
- 自动监测只更新报告，人工复核后才能调整资源库的政策信息。
- Actions 与 Cloudflare 超出免费额度可能收费，请核对账户计费设置。

## 测试
运行 node tests/regression.cjs（Node.js 18+，无需 npm 安装）。
Core regression checks 工作流用于自动运行核心测试，不替代 Cloudflare 部署验证。

## 发布验收清单
- [x] JavaScript 语法、页面引用及核心算法检查
- [ ] 最新 GitHub Actions 回归任务实际通过
- [ ] 最新 Cloudflare 部署完成、无痕访问拦截、授权登录
- [ ] 账单样本 PDF/PNG 标识、实际交易发票金额及打印
- [ ] 二维码实物扫码、图片格式导出
- [ ] API/CORS、DNS 查询、请求取消
- [ ] 备份恢复、URL 校验、主题收藏及移动端
- [ ] 首次资源监测生成报告、自动提交、站点展示
- [ ] 旧版本功能回归及安全复核

回滚：在 Cloudflare Deployments 中选择已验证的旧部署，或使用 GitHub revert 提交。切勿删除 Access 策略。


## PDF 工作台 · RC2.9
- 从首页打开 PDF 工作台，添加一个或多个 PDF，调整页面位置、旋转、复制、移除、选择范围和添加空白页，生成并下载新文件。源文件不变。
- 首次加载同站静态代码后，所有文档解析与生成在本地 Web Worker 内完成；不上传文件，不记录处理历史。可下载单 HTML 离线版，断网时使用现代浏览器打开；离线版不含导入文件。
- 单个 PDF 25 MiB，累计 80 MiB，最多 300 页。不支持加密或数字签名文档；不提供正文替换、OCR、脱敏保证；重建 PDF 可能丢失书签、交互表单和原元数据。
- 引擎为 MIT 许可 pdf-lib 1.17.1 和其依赖，许可见 pdf/pdf-licenses.txt。若维护者需重建，安装精确依赖版本（见许可文件版本），运行 `node scripts/bundle-pdf-lib.cjs`，按照输出核对并更新 `pdf/app.js` 的 SHA-256 与长度校验。
- 核心 PDF 测试由 `node tests/regression.cjs` 运行；可选浏览器验收 `node tests/pdf-browser.cjs`（Playwright 和可用 Chromium，按需设置 CHROMIUM_PATH）。发布后仍须通过 Cloudflare Access 登录单独验收。

## PDF 进阶工作台 · RC3.0
- 正文编辑：提取当前页/全篇文本、编辑并重新排版导出 PDF 或 TXT；不是原位无损替换。拉丁字符输出为可搜索文字，其他字符依赖系统字体并输出图像页。
- 压缩：结构优化（不保证缩小）、JPEG 页面压缩（丢失原文本层、向量、链接与表单）；显示文件大小变化。
- 图片互转：PDF 当前页或全篇导出 PNG/JPEG（多页 ZIP），多图生成 A4 或原比例 PDF。
- OCR：Tesseract.js-core 7.0.0 WASM，内置英文 tessdata_fast，可导入本地 .traineddata / .traineddata.gz（如 chi_sim、jpn）。识别当前页或第一张图，输出 TXT 或编辑重排。
- 完整离线 HTML 自带 PDF.js 5.6.205、OCR、英文模型及渲染资源，无网络请求；不保存文档。PDF ≤25 MiB、50 页；大页面降采样；数字签名与加密文档不支持。
- 维护：安装上述精确依赖、准备英文模型并运行 scripts/build-pdf-advanced.cjs；核对 advanced.js 的 PACK_SHA/PACK_SIZE/PACK_PARTS。许可见 pdf/advanced-assets/licenses.txt。

## RC3.1：原版式修订与三语 OCR
- 原版式修订：点击预览定位，新增、选择、调整、删除带 REVISION 标记的文字。输出保留原文字层、原页面与图像，添加透明修订图层；不进行隐藏原文字、无痕替换或数字签名修改。正文重排仍用于制作新文本稿。
- OCR 内置简体中文、日文和英文，支持中英及日英混合；所有模型在工具初始化时本地加载并校验 SHA-256，单页识别不请求网络。完整离线 HTML 含所有模型。
- 新模型来自 tesseract-ocr/tessdata_fast（Apache-2.0）；上游 Git blob 和本地摘要记录于 pdf/advanced-assets/languages.json。重建需准备相应官方模型并设置 CHI_SIM_TRAINEDDATA/JPN_TRAINEDDATA，运行 scripts/build-pdf-languages.cjs。
- CJK 修订图层依赖本机字形；输出为图片修订层，原始正文仍可搜索。旋转页使用 PDF.js 视口坐标转换。
