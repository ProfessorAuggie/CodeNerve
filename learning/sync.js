// Replay only local changes over the latest server snapshot.
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b)
const map = x => x !== null && typeof x === 'object' && !Array.isArray(x)
const setsById = items => new Map(
  Array.isArray(items) ? items.filter(item => typeof item?.id === 'string').map(item => [item.id, item]) : []
)

export function reconcile(base, local, remote, reset = false) {
  const result = {...remote}
  for (const field of new Set([...Object.keys(base), ...Object.keys(local)])) {
    const a = base[field], b = local[field]
    // Reset applies to study progress only. Keep merging sets and preferences.
    if (reset && ['problemProgress','bookmarks','completedLessons','quizScores'].includes(field)) {
      result[field] = b
      continue
    }
    if (same(a,b)) continue
    if (map(b)) {
      const entries = {...remote[field]}
      for (const key of new Set([...Object.keys(a ?? {}), ...Object.keys(b)])) {
        if (key === '__proto__' || same(a?.[key],b[key])) continue
        if (Object.hasOwn(b,key)) entries[key] = b[key]
        else delete entries[key]
      }
      result[field] = entries
    } else if (field === 'customProblemSets' && Array.isArray(b)) {
      const before = setsById(a), after = setsById(b), merged = setsById(remote[field])
      for (const id of before.keys()) if (!after.has(id)) merged.delete(id)
      for (const [id, set] of after) if (!same(before.get(id), set)) merged.set(id, set)
      result[field] = [...merged.values()]
    } else if (Array.isArray(b) && ['bookmarks','completedLessons'].includes(field)) {
      const kept = (remote[field] ?? []).filter(id => !a?.includes(id) || b.includes(id))
      result[field] = [...new Set([...kept, ...b.filter(id => !a?.includes(id))])]
    } else if (b === undefined) delete result[field]
    else result[field] = b
  }
  return result
}

// Keep the last acknowledged snapshot and unsent edits together. Nothing from
// guest mode or another account is included in a learner snapshot.
export function connect(client, app, user, adapter, status) {
  const key = 'learning:v1:'+client.supabaseUrl+':'+app+':'+user.id
  let base = {}, local = {}, reset = false, disposed = false, timer, flight
  let serial = 0
  try {
    const cached = JSON.parse(localStorage.getItem(key))
    if (cached && map(cached.base) && map(cached.local)) {
      base = cached.base
      local = cached.local
      reset = !!cached.reset
    }
  } catch { /* Storage-restricted browsers can still sync. */ }

  function cache() {
    try { localStorage.setItem(key, JSON.stringify({base,local,reset})) } catch { /* Session only. */ }
  }
  function change(snapshot, clear = false) {
    if (disposed) return
    serial++
    local = structuredClone(snapshot)
    reset ||= clear
    cache()
    status('Saving…')
    clearTimeout(timer)
    timer = setTimeout(sync, 500)
  }
  async function run() {
    for (let attempt=0; attempt<5 && !disposed; attempt++) {
      const table = () => client.from(app+'_progress')
      const own = query => query.eq('user_id',user.id)
      const {data: row,error} = await own(table().select('payload,revision')).maybeSingle()
      if (disposed) return
      if (error) throw error
      const version = serial
      const snapshot = local
      const remote = row?.payload ?? {}
      const merged = reconcile(base,local,remote,reset)
      if (!same(merged,remote)) {
        const write = row
          ? own(table().update({payload:merged})).eq('revision',row.revision)
          : table().insert({user_id:user.id,payload:merged})
        const result = await write.select('revision').maybeSingle()
        if (disposed) return
        if (result.error?.code === '23505') continue
        if (result.error) throw result.error
        if (!result.data) continue
      }
      base = merged
      if (version !== serial) {
        local = reconcile(snapshot,local,merged,reset)
        cache()
        continue
      }
      local = merged
      reset = false
      cache()
      if (!same(snapshot,merged)) adapter.restore(merged)
      status('Synced')
      return true
    }
    throw new Error('Concurrent edits')
  }
  function sync() {
    if (!flight) flight = run().catch(()=>{
      if (!disposed) status('Sync paused · Retry')
      return false
    }).finally(()=>{ flight=undefined })
    return flight
  }
  adapter.start(user,local,change)
  const refresh = () => { if (!document.hidden || !same(base,local)) void sync() }
  window.addEventListener('online', refresh)
  document.addEventListener('visibilitychange',refresh)
  const poll = setInterval(refresh,60000)
  void sync()
  return {
    sync,
    stop() {
      disposed = true
      clearTimeout(timer)
      clearInterval(poll)
      window.removeEventListener('online', refresh)
      document.removeEventListener('visibilitychange',refresh)
      if (!reset && same(base,local)) {
        try {
          const saved = JSON.parse(localStorage.getItem(key))
          if (saved && !saved.reset && same(saved.base,saved.local)) localStorage.removeItem(key)
        } catch { /* Storage may be unavailable. */ }
      }
      adapter.stop()
    },
  }
}
