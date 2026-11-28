const jsonResponse = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/visitors") {
      return jsonResponse({ error: "Not found" }, 404);
    }

    if (request.headers.get("Origin") !== env.ALLOWED_ORIGIN) {
      return jsonResponse({ error: "Origin not allowed" }, 403);
    }

    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return jsonResponse({ error: "WebSocket upgrade required" }, 426);
    }

    const roomId = env.VISITOR_ROOM.idFromName("site-wide");
    return env.VISITOR_ROOM.get(roomId).fetch(request);
  },
};

export class VisitorRoom {
  constructor(ctx) {
    this.ctx = ctx;
  }

  async fetch() {
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    this.ctx.acceptWebSocket(server);
    this.broadcastCount();

    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketClose() {
    this.broadcastCount();
  }

  webSocketError() {
    this.broadcastCount();
  }

  broadcastCount() {
    const message = JSON.stringify({
      type: "count",
      count: this.ctx.getWebSockets().length,
    });

    for (const socket of this.ctx.getWebSockets()) {
      socket.send(message);
    }
  }
}
