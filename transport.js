export function connectLive(onIdentity, onDisconnect) {
  const key = (localStorage.masalakey ??= Array.from(
    crypto.getRandomValues(new Uint8Array(32)),
    (n) => n.toString(16).padStart(2, "0"),
  ).join(""));
  const socket = new WebSocket(
    (location.protocol === "https:" ? "wss" : "ws") +
      "://" +
      location.host +
      "/live",
  );
  let pending,
    ready = false;
  socket.onopen = () => socket.send(JSON.stringify({ key }));
  socket.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.hello) {
      ready = true;
      onIdentity(msg);
      return;
    }
    if (!pending) return;
    clearTimeout(pending.timer);
    pending.resolve(msg);
    pending = null;
  };
  socket.onclose = () => {
    ready = false;
    pending?.reject(Error("Disconnected"));
    onDisconnect();
  };
  return {
    get ready() {
      return ready;
    },
    close: () => socket.close(),
    send: (msg) =>
      new Promise((resolve, reject) => {
        if (!ready || pending) return reject(Error("Not connected"));
        pending = {
          resolve,
          reject,
          timer: setTimeout(() => {
            socket.close();
            reject(Error("Timed out"));
          }, 8000),
        };
        socket.send(JSON.stringify(msg));
      }),
  };
}
