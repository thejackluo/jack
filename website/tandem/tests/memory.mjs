export function memory() {
  const entries = new Map()
  return {
    async getWithMetadata(k) {
      return entries.get(k)
    },
    async setJSON(k, data, options) {
      const was = entries.get(k)
      if (was ? options.onlyIfMatch !== was.etag : !options.onlyIfNew) return { modified: false }
      entries.set(k, { etag: crypto.randomUUID(), data })
      return { modified: true }
    },
  }
}
