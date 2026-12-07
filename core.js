// Secret Santa draw: random derangement respecting exclusion pairs.
// Runs fully in the browser: no network call, no account, results never stored.
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function parseParticipants(text) {
  const seen = new Set(); const out = [];
  text.split('\n').forEach((l) => {
    const n = l.trim();
    if (!n) return;
    const k = n.toLowerCase();
    if (!seen.has(k)) { seen.add(k); out.push(n); }
  });
  return out;
}

// Exclusion line format: "Alice > Bob" (also accepts "->" or "=>").
// The pair is excluded in BOTH directions: Alice will not draw Bob and Bob will not draw Alice.
// Unknown names or malformed lines are counted as ignored, never fatal.
function parseExclusions(text, names) {
  const lower = new Map(names.map((n) => [n.toLowerCase(), n]));
  const excl = new Map(names.map((n) => [n, new Set()]));
  let ignored = 0;
  text.split('\n').forEach((l) => {
    const line = l.trim();
    if (!line || line.startsWith('#')) return;
    const parts = line.split(/\s*(?:->|=>|>)\s*/).map((s) => s.trim()).filter(Boolean);
    if (parts.length !== 2) { ignored++; return; }
    const g = lower.get(parts[0].toLowerCase());
    const r = lower.get(parts[1].toLowerCase());
    if (!g || !r) { ignored++; return; }
    excl.get(g).add(r);
    excl.get(r).add(g);
  });
  return { excl, ignored };
}

// Backtracking assignment. Returns array assign[giverIndex] = receiverIndex,
// or null when no valid draw exists (or the node cap is hit for very large groups).
function draw(names, excl, maxNodes) {
  const n = names.length;
  if (n < 2) return null;
  const order = shuffle(Array.from({ length: n }, (_, i) => i));
  const assign = new Array(n).fill(-1);
  const used = new Array(n).fill(false);
  let nodes = 0;
  const cap = maxNodes || 5000000;
  function bt(i) {
    if (i === n) return true;
    if (++nodes > cap) return false;
    const g = order[i];
    const cand = shuffle(Array.from({ length: n }, (_, j) => j));
    for (const r of cand) {
      if (r === g || used[r]) continue;
      const forb = excl.get(names[g]);
      if (forb && forb.has(names[r])) continue;
      assign[g] = r; used[r] = true;
      if (bt(i + 1)) return true;
      assign[g] = -1; used[r] = false;
    }
    return false;
  }
  return bt(0) ? assign : null;
}

if (typeof module !== 'undefined') module.exports = { shuffle, parseParticipants, parseExclusions, draw };
