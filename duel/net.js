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

// Everything travels over ONE Trystero room: public relays are flaky, and a second room for the
// match often never finds the other players even when the lobby already has. Lobby presence goes
// on action 'p'; match state goes on action 'g' tagged with the room code, sent only to peers
// whose lobby presence says they are in that match.
export async function makeNet() {
  const T = await lib();
  const room = T.joinRoom({ appId: APP }, 'lobby'), P = action(room, 'p'), G = action(room, 'g');
  const self = T.selfId || 'me-' + Math.random().toString(36).slice(2, 10);
  const lob = new Map(), cbs = [];
  let mine = null, game = null;
  const fire = () => cbs.forEach(f => { try { f(); } catch (e) {} });
  P.on((d, id) => { if (!id || !d || typeof d !== 'object') return; lob.set(id, { peer: id, kind: 'viewer', sameTab: false, presence: d, t: performance.now() }); fire(); });
  G.on((d, id) => { if (!id || !d || !game || d.c !== game.code || !d.s) return; game.map.set(id, { peer: id, kind: 'viewer', sameTab: false, presence: d.s, t: performance.now() });
    const l = lob.get(id); if (l) l.t = performance.now(); });
  onJoin(room, id => { if (mine && id) try { P.send(mine, id); } catch (e) {} });
  onLeave(room, id => { lob.delete(id); if (game) game.map.delete(id); fire(); });
  setInterval(() => { if (mine) try { P.send(mine); } catch (e) {} }, 3000);
  const fresh = (map, t) => { for (const [id, p] of map) if (t - p.t > STALE) map.delete(id); };
  const mates = g => { const out = []; for (const [id, p] of lob) if (p.presence && p.presence.room === g.code) out.push(id); for (const id of g.map.keys()) if (!out.includes(id)) out.push(id); return out; };
  return {
    p2p: true,
    presence(o) { mine = o; try { P.send(o); } catch (e) {} return Promise.resolve(); },
    peers() { fresh(lob, performance.now()); return [{ peer: self, kind: 'viewer', sameTab: true, presence: mine }, ...lob.values()]; },
    onPeers(f) { cbs.push(f); setTimeout(f, 0); },
    async join(code) {
      const g = game = { code: String(code), map: new Map(), last: null };
      const beat = setInterval(() => { if (game === g && g.last) send(g.last); }, 1000);
      const send = o => { const to = mates(g); if (to.length) try { G.send({ c: g.code, s: o }, to); } catch (e) {} };
      return {
        presence(o) { g.last = o; send(o); return Promise.resolve(); },
        peers() { fresh(g.map, performance.now()); return [{ peer: self, kind: 'viewer', sameTab: true, presence: g.last }, ...g.map.values()]; },
        onConnection() {},
        leave() { clearInterval(beat); if (game === g) game = null; return Promise.resolve(); }
      };
    }
  };
}

// Everyone on both networks at once: the Claude room (signed-in viewers of the artifact) and the direct P2P
// network (public-link visitors, the GitHub page). Players are told apart by a per-tab `uid` in their presence,
// which also becomes their `peer` id here, so the same player reached both ways counts once and every client
// names every player the same way.
export function combine(uid) {
  const T = [], cbs = [], games = new Map(); let mine = null;
  const fire = () => cbs.forEach(f => { try { f(); } catch (e) {} });
  const merge = (lists, me) => {
    const out = [{ peer: uid, kind: 'viewer', sameTab: true, isMe: true, presence: me || {} }], seen = new Set([uid]);
    for (const list of lists) for (const p of list || []) {
      if (p.sameTab || p.kind !== 'viewer') continue; const pr = p.presence || {}, id = typeof pr.uid === 'string' && pr.uid ? pr.uid : p.peer;
      if (!id || seen.has(id)) continue; seen.add(id); out.push({ peer: id, kind: 'viewer', sameTab: false, presence: pr });
    }
    return out;
  };
  const room = code => {
    const g = { code, rs: [], last: null };
    g.attach = async ns => { try { const r = await ns.join(code); if (games.get(code) !== g) { r.leave && r.leave(); return; } g.rs.push(r); if (g.last) r.presence(g.last).catch(() => {}); } catch (e) {} };
    g.api = {
      presence(o) { g.last = { ...o, uid }; return Promise.all(g.rs.map(r => r.presence(g.last).catch(e => { if (!g.warned) { g.warned = 1; console.warn('presence refused', e && e.message); } }))); },
      peers: () => merge(g.rs.map(r => r.peers()), g.last),
      onConnection() {},
      leave() { if (games.get(code) === g) games.delete(code); const rs = g.rs.splice(0); return Promise.all(rs.map(r => Promise.resolve(r.leave && r.leave()).catch(() => {}))); },
    };
    return g;
  };
  return {
    get size() { return T.length; },
    p2p: false,
    add(ns, isP2P) {
      if (!ns) return; T.push(ns); if (isP2P) this.p2p = true;
      try { ns.onPeers(fire, () => {}); } catch (e) {}
      if (mine) ns.presence(mine).catch(() => {});
      for (const g of games.values()) g.attach(ns);
    },
    presence(o) { mine = { ...o, uid }; return Promise.all(T.map(ns => ns.presence(mine).catch(() => {}))); },
    peers: () => merge(T.map(ns => ns.peers()), mine),
    onPeers(f) { cbs.push(f); setTimeout(f, 0); },
    async join(code) { const old = games.get(code); if (old) return old.api; const g = room(code); games.set(code, g); await Promise.all(T.map(ns => g.attach(ns))); if (!g.rs.length && T.length) { games.delete(code); throw new Error('join failed'); } return g.api; },
  };
}
