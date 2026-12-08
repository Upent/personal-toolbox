# personal-toolbox · V1.0 RC1

私人在线工具箱，使用原生 HTML/CSS/JavaScript，托管于 Cloudflare Workers 静态资源服务。
当前为发布候选版；尚未完成端到端验收。

## 使用与维护
- 访问网站需通过已配置的 Cloudflare Access 身份验证。
- 地址数据是虚构测试资料；模拟账单固定带 SAMPLE 标识，不用于真实住址、身份或金融证明。商业发票仅填写实际交易。
- API 调试及 DNS 请求由浏览器发往所选外部服务；没有服务端代理。勿提交生产密钥、有效 JWT 或敏感域名。
- 配置备份为未加密 JSON，导入会覆盖对应本地设置；API 收藏默认不备份。
- GitHub main 更新触发 Cloudflare 部署（须查看部署状态确认）。.assetsignore 限定网站静态文件为 index.html 与 resource-monitor.json。
- 资源监测每周二日本时间 08:17 计划执行，也可从 Actions 手动运行。首次无报告属于尚未运行；页面文字变化不等于免费政策变化。
- 自动监测只更新报告，人工复核后才能调整资源库的政策信息。
- Actions 与 Cloudflare 超出免费额度可能收费，请核对账户计费设置。

## 测试
运行 node tests/regression.cjs（Node.js 18+，无需 npm 安装）。
Core regression checks 工作流用于自动运行核心测试，不替代 Cloudflare 部署验证。

## RC1 验收清单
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
