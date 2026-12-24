/* Akhand Ramayan Live Share — Durable Object.
   One LiveSession instance per 6-letter share code. The host phone
   POSTs its position (Kand + verse); viewers connect over WebSocket
   (or poll GET /state) and follow in real time. No accounts, no
   personal data — the state is just {kand, idx, type, updatedAt}.
   A session goes stale 90s after the host's last heartbeat; the host
   ends it explicitly when sharing stops. WebSockets use the
   hibernation API (acceptWebSocket + getWebSockets), so the object
   can sleep between heartbeats without dropping viewers. */

export class LiveSession {
  constructor(state) {
    this.state = state;
    this.position = null; // {kand, idx, type, updatedAt}
    this.ended = false;
  }

  async fetch(request) {
    var url = new URL(request.url);

    if (url.pathname === "/state") {
      if (request.method === "POST") {
        var body = await request.json().catch(function () {
          return null;
        });
        if (!body || typeof body.idx !== "number" || typeof body.kand !== "number") {
          return new Response(JSON.stringify({ ok: false, error: "bad state" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }
        if (body.end) {
          this.ended = true;
          this.broadcast({ end: true, ts: Date.now() });
          return new Response(
            JSON.stringify({ ok: true, ended: true, viewers: this.state.getWebSockets().length }),
            { headers: { "Content-Type": "application/json" } }
          );
        }
        this.ended = false;
        this.position = {
          kand: body.kand,
          idx: body.idx,
          type: body.type || "",
          updatedAt: Date.now(),
        };
        this.broadcast(this.position);
        return new Response(
          JSON.stringify({ ok: true, viewers: this.state.getWebSockets().length }),
          { headers: { "Content-Type": "application/json" } }
        );
      }
      // GET state
      var live = !!(
        this.position &&
        !this.ended &&
        Date.now() - this.position.updatedAt < 90000
      );
      return new Response(
        JSON.stringify({
          ok: true,
          missing: !this.position,
          ended: this.ended,
          live: live,
          viewers: this.state.getWebSockets().length,
          kand: this.position ? this.position.kand : null,
          idx: this.position ? this.position.idx : null,
          type: this.position ? this.position.type : "",
          updatedAt: this.position ? this.position.updatedAt : null,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    if (url.pathname === "/ws") {
      if (request.headers.get("Upgrade") !== "websocket") {
        return new Response("Expected WebSocket", { status: 426 });
      }
      var pair = new WebSocketPair();
      var client = pair[0];
      var server = pair[1];
      this.state.acceptWebSocket(server);
      if (this.position) server.send(JSON.stringify(this.position));
      if (this.ended) server.send(JSON.stringify({ end: true, ts: Date.now() }));
      return new Response(null, { status: 101, webSocket: client });
    }

    return new Response("Not found", { status: 404 });
  }

  broadcast(msg) {
    var text = JSON.stringify(msg);
    var sockets = this.state.getWebSockets();
    for (var i = 0; i < sockets.length; i++) {
      try {
        sockets[i].send(text);
      } catch (e) {
        // A dead socket is dropped by the runtime on close; ignore.
      }
    }
  }

  // Hibernation API: sockets are re-attached automatically; nothing to do
  // on message (viewers never send), close, or error.
  async webSocketMessage() {}
  async webSocketClose() {}
  async webSocketError() {}
}

export default {
  async fetch() {
    return new Response("Akhand Ramayan Live Share — ok", {
      headers: { "Content-Type": "text/plain" },
    });
  },
};
