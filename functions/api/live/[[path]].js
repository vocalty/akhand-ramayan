/* Akhand Ramayan Live Share — Pages Function forwarder.
   Routes /api/live/* to the LiveSession Durable Object.
   - GET  /api/live/<CODE>      -> current position (or missing/ended)
   - POST /api/live/<CODE>      -> host broadcasts {kand, idx, type} or {end:true}
   - GET  /api/live/<CODE>/ws   -> WebSocket; the host's moves are pushed live
   Binding LIVE_SESSIONS is configured in the Pages project settings
   (Dashboard → Workers & Pages → akhand-ramayan → Settings → Bindings →
   Durable Object, variable LIVE_SESSIONS, namespace akhand-ramayan-live).
   Until that binding exists, every call answers 503 "live not set up
   yet" and the app says so plainly instead of pretending to share. */

export async function onRequest(context) {
  var env = context.env;
  var url = new URL(context.request.url);
  var parts = url.pathname.split("/").filter(Boolean); // ["api","live",CODE] or ["api","live",CODE,"ws"]
  var code = (parts[2] || "").toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    return new Response(JSON.stringify({ ok: false, error: "bad code" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  if (!env.LIVE_SESSIONS) {
    return new Response(JSON.stringify({ ok: false, error: "live not set up yet" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
  var isWS = parts[3] === "ws";
  var id = env.LIVE_SESSIONS.idFromName("live-" + code);
  var stub = env.LIVE_SESSIONS.get(id);
  var doUrl = "https://live-session/" + (isWS ? "ws" : "state");
  var init = { method: context.request.method, headers: context.request.headers };
  if (context.request.method !== "GET" && context.request.method !== "HEAD") {
    init.body = context.request.body;
    init.duplex = "half";
  }
  return stub.fetch(new Request(doUrl, init));
}
