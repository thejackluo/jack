const production = ['jack-luo.com', 'www.jack-luo.com'].includes(location.hostname)
const optedOut = navigator.globalPrivacyControl || navigator.doNotTrack === '1'
async function visits() {
  if (!production) return
  try {
    const day = new Date().toISOString().slice(0, 10)
    const log = !optedOut && sessionStorage.getItem('jk-counted') !== day
    const first = !optedOut && localStorage.getItem('jack-last-visit') !== day
    const r = await fetch('/.netlify/functions/visitor-count', {
      method: log ? 'POST' : 'GET',
      headers: log ? { 'X-First-Today': first ? '1' : '0' } : {},
      cache: 'no-store',
    })
    const { count, days, logged } = await r.json()
    if (!r.ok || !Number.isSafeInteger(count)) return
    if (logged) {
      sessionStorage.setItem('jk-counted', day)
      localStorage.setItem('jack-last-visit', day)
    }
    return { count, days }
  } catch {}
}
const count = visits()
document.querySelector('#showLog').onclick = async () => {
  document.querySelector('#log').showModal()
  const el = document.querySelector('#counts')
  el.textContent = 'Checking visits…'
  const n = await count
  el.textContent = !production
    ? 'Counting is off in this preview.'
    : n === undefined
      ? 'The live counter is offline.'
      : n.count.toLocaleString() + ' measured sessions'
  if (n?.days?.length) {
    const table = document.createElement('table')
    table.innerHTML = '<thead><tr><th>Day (UTC)</th><th>Browsers</th><th>Sessions</th></tr></thead>'
    const body = table.createTBody()
    for (const [date, sessions, browsers] of n.days) {
      const row = body.insertRow()
      for (const value of [date, browsers, sessions]) row.insertCell().textContent = String(value)
    }
    el.append(table)
  }
}
const busy = document.querySelector('#busy')
busy.onclick = async () => {
  busy.textContent = 'Checking…'
  try {
    const response = await fetch('/.netlify/functions/calendar-busy', { cache: 'no-store' })
    const data = await response.json()
    if (!response.ok || typeof data.busy !== 'boolean') throw new Error()
    busy.textContent = data.busy ? 'Busy right now' : 'Free right now'
  } catch {
    busy.textContent = 'Availability unknown'
  }
  setTimeout(() => {
    busy.textContent = 'Check availability'
  }, 60000)
}
