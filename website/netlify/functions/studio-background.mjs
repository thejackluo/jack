import { handleAuthor } from './liminal.mjs'
import { runCodex } from '../codex-runtime.mjs'

// Netlify acknowledges this invocation with 202. Only a queued operation in
// the same authenticated session may run. The browser reads sanitized updates.
export default async function worker(req, context) {
  if (req.method !== 'POST') return
  await handleAuthor(req, context, runCodex)
}
