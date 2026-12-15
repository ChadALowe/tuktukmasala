import { DurableObject } from "cloudflare:workers";
import createRoom from "./room.cjs";

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/live") return env.ASSETS.fetch(request);
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response("WebSocket required", { status: 426 });
    if (request.headers.get("Origin") !== url.origin)
      return new Response("Origin mismatch", { status: 403 });
    return env.TOWN.get(env.TOWN.idFromName("public-v1")).fetch(request);
  },
};
const allowed = new Set([
  "",
  "race",
  "cater",
  "cancel",
  "finish",
  "vote",
  "collect",
  "start",
  "board",
]);
export class Masalapur extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rooms = new Map();
    this.sql = ctx.storage.sql;
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS standings (account TEXT PRIMARY KEY, name TEXT, earned INTEGER, deliveries INTEGER)",
    );
    this.board = this.top();
  }
  top() {
    return this.sql
      .exec(
        "SELECT name, earned, deliveries FROM standings ORDER BY earned DESC LIMIT 20",
      )
      .toArray();
  }
  fetch() {
    let [index, room] = [1, null];
    while (this.rooms.get(index)?.members.size >= 16) index++;
    if (!this.rooms.has(index))
      this.rooms.set(index, {
        ...createRoom(),
        members: new Set(),
        epoch: Date.now(),
      });
    room = this.rooms.get(index);
    const pair = new WebSocketPair(),
      socket = pair[1];
    const id = crypto.randomUUID().replaceAll("-", "").slice(0, 20);
    let account = null,
      trip = null,
      last = 0,
      closed = false;
    const cleanup = () => {
      if (closed) return;
      closed = true;
      room.members.delete(id);
      room.users.delete(id);
      room.votes.delete(id);
      room.scores.delete(id);
      if (!room.members.size) this.rooms.delete(index);
    };
    room.members.add(id);
    socket.accept();
    socket.addEventListener("close", cleanup);
    socket.addEventListener("error", cleanup);
    socket.addEventListener("message", async ({ data }) => {
      try {
        let now = Date.now();
        if (typeof data !== "string" || data.length > 1800) throw Error();
        let msg = JSON.parse(data);
        if (!account) {
          if (!/^[a-f0-9]{64}$/.test(msg.key)) throw Error();
          account = Array.from(
            new Uint8Array(
              await crypto.subtle.digest(
                "SHA-256",
                new TextEncoder().encode(msg.key),
              ),
            ),
            (n) => n.toString(16).padStart(2, "0"),
          ).join("");
          let record = this.sql
            .exec("SELECT earned FROM standings WHERE account=?", account)
            .toArray()[0];
          room.scores.set(id, record?.earned || 0);
          socket.send(JSON.stringify({ hello: id, room: index }));
          return;
        }
        if (
          now - last < 55 ||
          !allowed.has(msg.event) ||
          ![msg.x, msg.z, msg.r].every(Number.isFinite) ||
          Math.max(Math.abs(msg.x), Math.abs(msg.z)) > 1024
        )
          throw Error();
        last = now;
        let error = "";
        if (msg.event === "start") trip = { at: now, pickup: false, travel: 0 };
        if (msg.event === "collect" && trip && msg.walk) trip.pickup = true;
        const old = room.users.get(id);
        if (trip?.pickup && old && !msg.walk)
          trip.travel += Math.min(
            Math.hypot(msg.x - old.x, msg.z - old.z),
            (32 * (now - old.at)) / 1000,
          );
        if (msg.event === "finish") {
          if (
            !trip?.pickup ||
            now - trip.at < 3000 ||
            trip.travel < 5 ||
            !msg.walk
          ) {
            msg.event = "";
            error = "Online score requires pickup, driving and handoff";
          } else {
            msg.points = 150 + Math.min(550, Math.round(trip.travel));
          }
          trip = null;
        }
        let world = room.update({ ...msg, id });
        if (msg.event === "finish") {
          this.sql.exec(
            "INSERT INTO standings VALUES(?,?,?,1) ON CONFLICT(account) DO UPDATE SET name=excluded.name, earned=earned+excluded.earned, deliveries=deliveries+1",
            account,
            room.users.get(id).name,
            msg.points,
          );
          this.board = this.top();
        }
        socket.send(
          JSON.stringify({
            ...world,
            error,
            room: index,
            clock: now - room.epoch,
            leaders: this.board,
          }),
        );
      } catch {
        socket.close(1008, "Invalid game update");
        cleanup();
      }
    });
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
}
