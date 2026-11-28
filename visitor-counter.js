(() => {
  const socketUrl = "wss://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/visitors";
  const counter = document.getElementById("visitor-count");
  const label = document.getElementById("visitor-count-label");

  if (!counter || !label) {
    return;
  }

  if (socketUrl.includes("YOUR-WORKER")) {
    counter.dataset.state = "offline";
    label.textContent = "实时访客待配置";
    return;
  }

  let retryDelay = 1000;

  function connect() {
    const socket = new WebSocket(socketUrl);

    socket.addEventListener("open", () => {
      counter.dataset.state = "loading";
      label.textContent = "正在获取访客数";
    });

    socket.addEventListener("message", (event) => {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch (error) {
        console.error("实时访客服务返回了无效数据。", error);
        return;
      }

      if (data.type !== "count" || !Number.isSafeInteger(data.count) || data.count < 0) {
        console.error("实时访客服务返回了无效的在线人数。");
        return;
      }

      retryDelay = 1000;
      counter.dataset.state = "online";
      label.textContent = `实时访客 ${data.count} 人`;
    });

    socket.addEventListener("close", () => {
      counter.dataset.state = "offline";
      label.textContent = "实时访客暂不可用";
      window.setTimeout(connect, retryDelay);
      retryDelay = Math.min(retryDelay * 2, 30000);
    });

    socket.addEventListener("error", () => socket.close());
  }

  connect();
})();
