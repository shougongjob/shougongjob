# 手工活咨询页面

页面使用 GitHub Pages 部署；Hits.sh 显示累计访问量，实时在线访客数量由 Cloudflare Worker 和 Durable Object 维护。

## 部署实时访客服务

1. 在 Cloudflare 账户中启用 Workers，并安装 Wrangler：`npm install -g wrangler`。
2. 进入 `worker` 目录，运行 `wrangler login` 登录，然后运行 `wrangler deploy`。
3. 复制部署成功后显示的 Worker 域名，在 `visitor-counter.js` 中将 `socketUrl` 改为 `wss://<Worker域名>/visitors`。
4. 确认 `worker/wrangler.toml` 中的 `ALLOWED_ORIGIN` 与 GitHub Pages 网站的来源完全一致（默认是 `https://shougongjob.github.io`，来源不包含页面路径）。
5. 提交更改到 `main` 分支，等待 GitHub Actions 完成 Pages 部署。打开网站后，页眉会显示当前已连接的页面数；访客离开或断开连接后人数会实时更新。

Hits.sh 统计累计页面访问量，不代表当前在线人数。在线人数统计的是当前 WebSocket 连接数（打开页面的标签页数）。Hits.sh 会收到徽章图片请求以统计访问；Worker 地址未配置或服务不可用时，页面会明确显示实时访客状态，并自动尝试重新连接。
