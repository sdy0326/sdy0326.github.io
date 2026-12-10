// Peer-to-peer multiplayer for when the game runs outside Claude (e.g. on GitHub Pages).
// Browsers find each other through public signalling relays (Trystero) and then talk
// directly over WebRTC. It mimics the small part of Claude's room API that game.js uses:
//   ns.presence(obj) / ns.peers() / ns.onPeers(cb) / ns.join(code) → room
//   room.presence(obj) / room.peers() / room.onConnection() / room.leave()

const APP = 'sdy0326.github.io/duel-field/v1';
const SOURCES = ['https://esm.run/trystero@0.21', 'https://cdn.jsdelivr.net/npm/trystero@0.21/+esm', 'https://esm.sh/trystero@0.21'];
const STALE = 9000;   // a peer silent this long is treated as gone

async function lib() {
  let last;
  for (const u of SOURCES) { try { const m = await import(u); if (m.joinRoom) return m; } catch (e) { last = e; } }
  throw last || new Error('p2p library unavailable');
}

// Trystero changed its API over versions; these helpers accept either shape.
function action(room, name) {
  const a = room.makeAction(name);
  if (Array.isArray(a)) return { send: (d, to) => a[0](d, to), on: f => a[1]((d, id) => f(d, id)) };
  return { send: (d, to) => a.send(d, to ? { target: to } : undefined), on: f => a.onMessage((d, m) => f(d, m && (m.userId || m.peerId))) };
}
const onJoin = (room, f) => room.onPeerJoin ? room.onPeerJoin(f) : room.onUserJoin(e => f(e && (e.userId || e.peerId)));
const onLeave = (room, f) => room.onPeerLeave ? room.onPeerLeave(f) : room.onUserLeave(e => f(e && (e.userId || e.peerId)));

// One shared presence channel: every peer broadcasts a small object, everyone keeps the latest per peer.
function channel(T, roomId, onChange) {
  const room = T.joinRoom({ appId: APP }, roomId), ch = action(room, 'p'), map = new Map();
  let mine = null, alive = true;
  const self = T.selfId || 'me-' + Math.random().toString(36).slice(2, 10);
  ch.on((d, id) => { if (!id || !d || typeof d !== 'object') return; map.set(id, { peer: id, kind: 'viewer', sameTab: false, presence: d, t: performance.now() }); onChange && onChange(); });
  onJoin(room, id => { if (mine && id) try { ch.send(mine, id); } catch (e) {} });
  onLeave(room, id => { map.delete(id); onChange && onChange(); });
  // keep presence fresh even when nothing changes, so late joiners and stale checks work
  const beat = setInterval(() => { if (mine && alive) try { ch.send(mine); } catch (e) {} }, 3000);
  return {
    self,
    set(o) { mine = o; if (alive) try { ch.send(o); } catch (e) {} },
    list() {
      const t = performance.now();
      for (const [id, p] of map) if (t - p.t > STALE) map.delete(id);
      return [{ peer: self, kind: 'viewer', sameTab: true, presence: mine }, ...map.values()];
    },
    leave() { alive = false; clearInterval(beat); map.clear(); try { room.leave(); } catch (e) {} }
  };
}

export async function makeNet() {
  const T = await lib();
  let cbs = [];
  const lobby = channel(T, 'lobby', () => cbs.forEach(f => { try { f(); } catch (e) {} }));
  return {
    p2p: true,
    presence(o) { lobby.set(o); return Promise.resolve(); },
    peers: () => lobby.list(),
    onPeers(f) { cbs.push(f); setTimeout(f, 0); },
    async join(code) {
      const g = channel(T, 'game-' + String(code).toLowerCase());
      return { presence(o) { g.set(o); return Promise.resolve(); }, peers: () => g.list(), onConnection() {}, leave() { g.leave(); return Promise.resolve(); } };
    }
  };
}
