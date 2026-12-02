// Nginx limit_req, nodelay: the first admission plus the configured excess burst.
export const DAILY_MAX = 20_000
const DAY_MS = 86_400_000
const CLIENT_INTERVAL = 250
const GLOBAL_INTERVAL = 25
const CLIENT_CAPACITY = 9
const GLOBAL_CAPACITY = 41
const next = (now, tat, interval) => Math.max(now, tat) + interval

export function initialize(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS global_state (id INTEGER PRIMARY KEY CHECK(id=1), tat INTEGER NOT NULL, last_ms INTEGER NOT NULL, day INTEGER NOT NULL, used INTEGER NOT NULL)')
  sql.exec('CREATE TABLE IF NOT EXISTS client_state (client TEXT PRIMARY KEY, tat INTEGER NOT NULL) WITHOUT ROWID')
}

// Caller executes inside one SQLite transaction in a single named Durable Object.
export function reserve(sql, client, clock) {
  const [global] = sql.exec('SELECT tat, last_ms, day, used FROM global_state WHERE id=1').toArray()
  const now = Math.max(clock, global?.last_ms ?? 0)
  const day = Math.floor(now / DAY_MS)
  const used = global?.day === day ? global.used : 0
  if (used >= DAILY_MAX) return 503

  const globalNext = next(now, global?.tat ?? 0, GLOBAL_INTERVAL)
  if (globalNext > now + GLOBAL_INTERVAL * GLOBAL_CAPACITY) return 429
  const [row] = sql.exec('SELECT tat FROM client_state WHERE client=?', client).toArray()
  const clientNext = next(now, row?.tat ?? 0, CLIENT_INTERVAL)
  if (clientNext > now + CLIENT_INTERVAL * CLIENT_CAPACITY) return 429

  if (global && global.day !== day) sql.exec('DELETE FROM client_state WHERE tat<=?', now)
  sql.exec('INSERT INTO global_state VALUES (1, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET tat=excluded.tat,last_ms=excluded.last_ms,day=excluded.day,used=excluded.used',
    globalNext, now, day, used + 1)
  sql.exec('INSERT INTO client_state VALUES (?, ?) ON CONFLICT(client) DO UPDATE SET tat=excluded.tat', client, clientNext)
  return 204
}
