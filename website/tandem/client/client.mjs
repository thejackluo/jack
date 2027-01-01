// Use the SDK entry point without browser globals or persistent default stores.
import { logger } from 'matrix-js-sdk/lib/logger.js'
// SDK components which use the global logger can otherwise print room or device IDs.
logger.methodFactory = () => () => {}
logger.rebuild()
export { createClient, MemoryStore, MatrixScheduler, preloadRustCrypto } from 'matrix-js-sdk/lib/matrix.js'
export { VerificationPhase } from 'matrix-js-sdk/lib/crypto-api/verification.js'
export { Attachment, EncryptedAttachment } from '@matrix-org/matrix-sdk-crypto-wasm'
export { SyncAccumulator } from 'matrix-js-sdk/lib/sync-accumulator.js'
