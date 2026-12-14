# 发版

1. 合并前运行 `npm run check`，用浏览器验证受影响页面及真实交互。
2. 从干净提交运行 `npm run package -- --version YYYY.MM.DD.N`，每次版本号唯一。
3. 在 GitHub Releases 创建对应 tag，附件上传 dist 中的站点 ZIP、SHA256 和 commit 记录。不要把 ZIP 提交到代码仓库。
4. 由负责人按运维提供的部署流程执行服务器 dry-run；校验通过后备份并发布。凭据通过安全渠道提供，不放本仓库。
5. 公网验收：首页及实际页面内容、导航、6个PDF下载按钮、本地PDF分段请求、备案号、MES/WMS交互。目录路径末尾 `/` 和无尾斜杠入口都要检查。
6. 记录版本、commit、SHA256、校验结果和回滚位置。失败按实际发布流程停下，不绕过门禁。

地区引导资源 `scripts/geo-guidance.v*.js` 和 `styles/geo-guidance.v*.css` 也供国际官网 Framer 使用。更新时发布新的文件名，保留两站仍在使用的版本。回滚整站时保留 Framer 仍引用的 JS 和 CSS 并回读正式 URL。若无法保留，先在 Framer 撤下引用或切回可用版本，确认发布生效后再回滚国内站。

2026-11-17 上线基线：46 页，4,724 处资源引用通过。下载页有6个入口，站点包含8份PDF资源。该计数只描述基线，不限制后续新增页面。

## 中文站旧案例链接

将 [案例跳转配置](operations/production-line-redirect.conf) 合入 tier0.cn 的 HTTPS server 块。配置位于站点 ZIP 之外，需要单独应用。检查现有同名 location，执行 nginx -t 并按运维流程重载。若 CDN 缓存了旧的 404，刷新这两个旧路径。

验收带和不带尾斜杠的旧链接，两者的首个响应都应为 301，Location 路径均为 `/solution/production-line-optimization/`，并保留原查询参数。跟随跳转后应返回 200，页面标题包含“生产线优化”。

## 中文站 llms.txt 编码

[llms.txt 编码配置](operations/llms-charset.conf) 应保留在 tier0.cn 的 HTTPS server 块中。站点 ZIP 部署只同步站点目录。若迁移或替换 Nginx 配置，将此配置合入目标 server 块，已有同名 location 时合并其中的指令。执行 `nginx -t` 并按运维流程重载。

每次发版后检查不带查询参数的公网原链接。使用 GET 确认状态为 200 且响应头含 `Content-Type: text/plain; charset=utf-8`，再用新浏览器会话确认「Tier0 中文官网」和正文显示正常。若 CDN 仍返回旧响应头，对该地址执行 URL 刷新后复验。

```sh
curl -fsS -D - -o /dev/null https://tier0.cn/llms.txt
```
