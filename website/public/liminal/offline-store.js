// The page writes public build data. The worker reads the very same bytes after
// a restart. Each operation resolves only after its transaction has committed.
const limbinalDownloads = (() => {
  let connection
  function open() {
    if (!connection) {
      connection = new Promise((resolve, reject) => {
        const req = indexedDB.open('limbinal-offline-v1', 1)
        req.onupgradeneeded = () => req.result.createObjectStore('files')
        req.onerror = () => reject(req.error)
        req.onsuccess = () => {
          const db = req.result
          db.onversionchange = () => { connection = null; db.close() }
          db.onclose = () => { connection = null }
          resolve(db)
        }
      }).catch(error => { connection = null; throw error })
    }
    return connection
  }
  async function query(mode, run) {
    const db = await open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('files', mode)
      const req = run(tx.objectStore('files'))
      tx.onabort = () => reject(tx.error || Error('Storage'))
      tx.oncomplete = () => resolve(req.result)
    })
  }
  return {
    keys: () => query('readonly', store => store.getAllKeys()),
    get: key => query('readonly', store => store.get(key)),
    put: (key, value) => query('readwrite', store => store.put(value, key)),
    delete: key => query('readwrite', store => store.delete(key)),
  }
})()
