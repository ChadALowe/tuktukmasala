const fs = require("fs"),
  http = require("http"),
  path = require("path");
const file = path.join(__dirname, "index.html");
let catering = null,
  roundId = 0;
const users = new Map(),
  scores = new Map(),
  votes = new Map();
let race = 0,
  champ = "",
  team = 0,
  cycle = 0;
const server = http.createServer((req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.url === "/" && req.method === "GET") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(
      fs
        .readFileSync(file, "utf8")
        .replace(
          "<meta charset",
          "<meta name=masalalive content=1><meta charset",
        ),
    );
  }
  if (
    req.method !== "POST" ||
    req.url !== "/sync" ||
    req.headers["content-type"] !== "application/json" ||
    (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)
  ) {
    res.writeHead(404);
    return res.end();
  }
  let raw = "";
  req.on("data", (b) => {
    raw += b;
    if (raw.length > 2048) req.destroy();
  });
  req.on("end", () => {
    try {
      let { id, x, z, r, walk, coat, name, company, event, points, vote } =
          JSON.parse(raw),
        now = Date.now();
      for (let [key, u] of users) if (now - u.at > 4500) users.delete(key);
      if (
        !/^[a-z0-9]{8,26}$/.test(id) ||
        ![x, z, r].every(Number.isFinite) ||
        (users.size >= 16 && !users.has(id))
      )
        throw Error();
      name =
        String(name)
          .replace(/[^A-Za-z0-9 _-]/g, "")
          .slice(0, 16) || "Guest";
      let prior = users.get(id);
      if (
        catering &&
        ((!catering.complete && catering.drivers.some((k) => !users.has(k))) ||
          now - catering.started > 420000)
      )
        catering = null;
      if (event === "cater") {
        if (!catering || catering.complete)
          catering = {
            round: ++roundId,
            drivers: [],
            done: [],
            started: now,
            complete: false,
          };
        if (catering.drivers.length < 2 && !catering.drivers.includes(id))
          catering.drivers.push(id);
      }
      if (
        event === "cancel" &&
        catering?.drivers.includes(id) &&
        !catering.complete
      )
        catering = null;
      if (
        event === "finish" &&
        catering?.drivers.length === 2 &&
        catering.drivers.includes(id) &&
        !catering.done.includes(id)
      ) {
        catering.done.push(id);
        if (catering.done.length === 2) catering.complete = true;
      }
      users.set(id, {
        id,
        company: String(company || "")
          .replace(/[^a-zA-Z0-9 _-]/g, "")
          .slice(0, 16),
        name,
        x,
        z,
        r,
        walk: !!walk,
        coat: Math.min(5, Math.max(0, coat | 0)),
        at: now,
        joined: prior?.joined || 0,
      });
      if (event === "race" && (!race || champ || now - race > 190000)) {
        race = now + 7000;
        champ = "";
      }
      if (event === "race" && now < race) users.get(id).joined = race;
      if (event === "vote" && users.has(vote) && id !== vote)
        votes.set(id, vote);
      if (event === "finish") {
        scores.set(
          id,
          (scores.get(id) || 0) + Math.min(1500, Math.max(0, points | 0)),
        );
        if (users.size >= 2 && ++team >= 4) {
          team = 0;
          cycle++;
        }
        if (
          prior?.joined === race &&
          race &&
          now >= race &&
          now - race < 190000 &&
          !champ
        )
          champ = name;
      }
      let players = [...users.values()].map((p) => ({
        ...p,
        score: scores.get(p.id) || 0,
        votes: [...votes.values()].filter((k) => k === p.id).length,
      }));
      let companies = [
        ...new Set(players.map((p) => p.company).filter(Boolean)),
      ]
        .map((name) => ({
          name,
          total: players.reduce(
            (total, p) => total + (p.company === name ? p.score : 0),
            0,
          ),
        }))
        .sort((a, b) => b.total - a.total);
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          players,
          catering,
          companies,
          race,
          until: race - now,
          champ,
          team,
          cycle,
        }),
      );
    } catch {
      res.writeHead(400);
      res.end();
    }
  });
});
server.listen(
  Number(process.env.PORT) || 8787,
  process.env.HOST || "127.0.0.1",
  () => console.log("Tuk Tuk Malala running at", server.address()),
);
