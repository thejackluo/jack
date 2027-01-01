# Tandem

[Open Tandem on your computer](https://jack-luo.com/tandem/). Scan the QR code with your iPhone camera, open the link in Safari, check the six digits and tap Connect. No extra hardware, account or install is needed.

- Type or paste into either tab to send a draft. Scroll a long draft to move the same text on the other screen. On the phone, copy text, open an HTTPS link or use Share.
- Use **Connect & share screen** where Safari offers display capture. It is view only and iOS can pause or restrict what is visible. Or choose **Share images** and select up to 12 images. The phone prepares smaller JPEGs and sends the current one at a time. Swipe or use left and right on the computer to switch. Focus the view and use +, − or the mouse wheel to zoom, drag to pan and 0 to fit. Remove all images to end sharing. A recipient can keep a copy.
- A browser agent can load the desktop page and present its QR code or private link. Share only with a trusted browser. The recipient can see what you share and type in Tandem. A webpage cannot forward mouse or keyboard events into native iPhone apps.
- Disconnect on either side. Keep both tabs open. The QR is valid for three minutes and one phone. A session ends after 20 minutes or when connectivity is lost.

## Tandem Inbox beta

[Open the standalone inbox](https://jack-luo.com/tandem-inbox/) on a trusted, permitted computer. The sample runs locally with no account. Connecting uses the Matrix JavaScript SDK and WebAssembly crypto. A temporary session is the default. No hardware or Windows app is required.

1. Follow [Beeper’s iPhone guide](https://help.beeper.com/chat-networks/instagram) on your own phone and check for the cloud icon in Accounts. For WhatsApp, use [Beeper’s WhatsApp setup](https://help.beeper.com/whatsapp) and check for a cloud connection too. On-device conversations cannot sync through this client. Beeper Cloud processes messages for linked accounts. Review [Beeper’s privacy explanation](https://help.beeper.com/en_US/troubleshooting/beeper-on-device-vs-beeper-cloud-what-goes-to-beeper-servers) before connecting.
2. Follow [Beeper’s Matrix account guide](https://help.beeper.com/quick-references/how-can-i-reset-or-set-a-password) on your personal device. Use a dedicated Matrix password. Never put your Instagram or WhatsApp credentials, a login code or recovery key in Tandem.
3. Connect Beeper, check for an existing conversation and use **Verify device** if the trusted client supports it. Approve only a matching request you initiated. The inbox can show only the history available to this session. Device verification and historical key availability can vary. No recovery key import is offered.
4. Search chats with Ctrl + K. Filter Instagram, WhatsApp or unread conversations. The shortcut in the empty pane opens the most recent matching Instagram chat when one is available. The list sorts both networks by recency. Tap the chat header for participants. Mark as unread sets a Matrix account flag. Mark as read clears it and requests a private receipt by default. To share read receipts, open **Manage** and enable **Share read receipts**. With this enabled, reaching the newest readable incoming message in a focused chat for 800 ms can share a receipt. A manually marked unread conversation is skipped until marked read. Marking unread cannot retract an existing receipt. **Seen by** shows explicit receipts supplied to Tandem. Each network determines what it relays.
5. On a private computer only, select **Keep me signed in on this device** before signing in. Close the tab to keep your session. **Sign out** removes saved data and asks Beeper to revoke the session. Temporary tabs also attempt logout after 15 minutes of inactivity or when closed. If logout is unconfirmed, check your sessions in Beeper.

### Local storage and offline use

- One saved device can be active in one tab per browser profile. A saved session requires Web Locks, Web Crypto and IndexedDB. A localStorage flag indicates that a saved device exists. The password is never saved by Tandem.
- A nonextractable browser key encrypts the session token, SDK storage key, recent recognized chat timelines, sync position, up to 60 text drafts and up to 200 small profile photos. The SDK maintains its own encrypted device database. The key is available to this browser profile and code running on this website’s origin. Use this only where you trust both. Clearing site data or signing out deletes local keys, which may affect access to older messages.
- **Manage** shows local save and offline readiness. Once installed, the offline reader caches only public app files. A saved copy can reopen offline before Beeper confirms the session. The initial local window grows as you load or receive messages, targeting 100 events per conversation. Gaps in sync can reset this window. A trusted device keeps up to 60 failed sends for manual recovery and a 48 MiB cache of encrypted uploads. Cached uploads are used for up to seven days. Other media require a live connection. Unsent file selections are temporary. Sending pauses while offline. Tandem retries a dropped incremental sync once from the same position, then uses the Matrix client’s normal backoff. **Reconnect** wakes a stalled request and checks the signed-in session without reloading. Sending resumes only after a live sync succeeds. **Manage** shows the last successful live sync. Reconnecting never resubmits a failed message. Use **Retry send** if you need to retry one.
- **Manage** shows local counts for profile pictures and reasons for missing photos. **Refresh profile pictures** checks for changes while keeping the previous picture visible if a request fails. Photos already included with a chat load first. Missing photos can come from the room, member, full Beeper profile, or the same Matrix account’s direct chat on that network. If none are available, Tandem shows initials. The summary contains no names, account IDs, links or chat text.

### Messages and history

- Enter sends, Shift + Enter adds a line. Choose a reply arrow to quote a message. Click a quote to jump back, or a reaction to see its senders. Replies and reaction counts reflect loaded events. Use the smile beside a message to add a reaction. Choose the same reaction again to remove it. Matrix reactions expose the emoji and event reference to the homeserver even in encrypted chats. Link cards use message metadata and Matrix thumbnails where provided. A bare URL gets a basic card. Tandem does not request previews from the linked sites.
- Temporary transport errors get up to two retries with the same Matrix transaction. **Retry send** reuses the transaction for an unconfirmed local send. A confirmed bridge failure instead uses Beeper retry metadata to reference the original event. **Send again** deliberately sends a new copy. **Delete** discards a local failure or requests redaction of your own sent event. A network may reject a redaction or retain copies.
- Attach one file up to 32 MiB by choosing it, dropping it in the thread or pasting it in the composer. Text becomes the caption. GIFs come from the device. **Make JPEG** converts a supported still image locally to a JPEG up to 2048 pixels on its longest side before sending. Actual media support, caption handling and file limits depend on both Beeper and the destination. An accepted send confirms only that the Matrix server accepted the event. **Sent** and **Delivered** depend on status events from the room’s bridge. An upload failure keeps the draft. After a bridge rejection, use **Restore attachment to draft** when the original can still be downloaded. Check the chat before retrying. Switching conversations during an upload may leave an encrypted blob on the server without a message.
- The Matrix sync filter requests five timeline events per room with lazy membership. Events can include reactions or state updates. Scroll to the top or use Load earlier messages for 30 more events. Photos and avatars load near the viewport. Audio, video and file downloads require an explicit click. Avatar downloads are limited to 5 MiB. Limited-view media stay in the original app. Click the conversation title to load the full member list.
- The browser accepts outbound messages only for recognized joined Megolm rooms. The bundled Matrix Rust library encrypts attachments before upload and checks encrypted media on download. The upload contains opaque bytes and no filename. Media requests start at the fixed Matrix host. When Beeper redirects a download, an isolated worker can follow the redirect to allowed HTTPS media hosts without sending the Matrix authorization header across origins. Message-provided web URLs are never fetched as images. Sign-out aborts media requests and revokes local object URLs.
- The history module converts SDK events to plain records with stable event IDs, sender IDs, timestamps, reply relationships, reactions and media references. It performs no export, background indexing or Rolo sync. Treat these records as sensitive, including any media keys. Future consumers should use account, network, room and event IDs for source attribution and reprocess changes and redactions.

This is an independent Matrix client. Its session can access all networks on your Beeper account, though the UI filters by bridge metadata. The provider is fixed to matrix.beeper.com. The personal site serves code and fonts. It does not receive the login or chat data. Use the live beta only where permitted. Being able to reach a sign-in endpoint alone is insufficient evidence of chat compatibility.

From the website directory, run `npm run tandem:build` to install the client dependencies from the isolated lockfile and bundle the SDK, licenses and WASM locally. This also runs before Astro builds. For local testing run `node tandem/serve.mjs` and visit `/tandem-inbox/`. Run `node --test tandem/tests/*.test.mjs` and `node tandem/tests/inbox-browser.mjs` with Playwright and Chromium available. The browser test replaces the network provider with a fixture and checks ciphertext, UI, room selection, persistence and sign-out. It never logs into a real account. Set `TANDEM_SCALE=1` for the additional 1,649-room saved inbox and reconnect test. Run `node tandem/tests/inbox-redirect-browser.mjs` with OpenSSL and Chromium to test a Wasabi photo redirect, credential isolation and rejection of other destinations using local HTTPS fixtures.

## Draft Instagram replies with a paired iPhone

1. Open [Instagram replies](https://jack-luo.com/tandem/instagram/) in your computer browser. Scan the code with the iPhone camera, match the six digits and tap **Pair for replies** in Safari.
2. Read the conversation on your phone. To share context with the computer, paste one message into Tandem on the phone and tap **Show on PC**, or send a screenshot. Only share content you are allowed to show on that computer.
3. Write on the computer and press **Ctrl + Enter** or **Send to iPhone**. Your edits stay on the computer until you transfer them. You can leave the Instagram username blank. An optional username gives you a chat shortcut on the phone where Instagram supports it.
4. Bring Safari to the foreground. Tap **Copy reply**, switch to Instagram, check the chat, paste and send. If the shortcut opens a web page or the wrong conversation, use the app directly. The computer shows **On iPhone** once the phone receives the draft and **Copied** once the clipboard write succeeds. Neither confirms delivery to the Instagram recipient.
5. Clear the draft or disconnect on either device. Text already copied can remain on the device clipboard.

The computer only needs access to Tandem. Your Instagram account, inbox and final send stay on your iPhone. Use the site only on devices and networks where personal pairing is allowed. No Instagram sign-in, API, proxy or inbox access is involved in the transfer.

Keep the computer tab open and connected. The relay holds the latest encrypted draft even when WebRTC is connected so you can switch apps briefly. If Safari stops responding for five minutes, the connection expires. Closing a tab, losing the computer connection or reaching the 20-minute limit can end it earlier.

Run `node tandem/tests/instagram-browser.mjs` to check two isolated Chromium browsers with external web requests blocked, using both the direct channel and relay. These tests use example text and never open Instagram. Physical iPhone behavior, including app shortcuts and Safari suspension, needs a device check.

## Browser connection

The site creates a fresh key and draws the QR locally with qrcode-generator 2.0.4 (MIT). The invitation carries the key in a URL fragment that the phone strips on load. No outside QR service gets the link. A same-origin Netlify function with conditional blob writes pairs the two tabs. It accepts one claim, validates separate browser tokens and keeps one encrypted snapshot from each side. Each update uses Web Crypto AES-GCM with a random IV and the sender role and revision as additional data. The service sees metadata such as times and revision numbers. A successful close request clears the slot. Expired entries are inaccessible and overwritten on reuse.

Video and edits use WebRTC when possible. Cloudflare STUN helps with network discovery. Peers can learn each other's network addresses. If a direct route fails, text, screenshots and periodic video previews while sharing can still pass through the encrypted relay. Expect a slower refresh on that path. Keep sensitive notifications hidden when sharing. The site has no microphone permission.

Run `node tandem/tests/link-browser.mjs` from the website directory with Playwright available. It starts a local service with an in-memory store and a loopback STUN fixture. For real two-device use, open the hosted page over HTTPS. The following archive predates browser pairing.

## Archived adapter experiment

Use a Windows keyboard and mouse with a personal iPhone. [Open the old desk](https://jack-luo.com/tandem/desk.html) or extract the local download and open **Tandem.html** in a desktop browser. Try the practice phone first. Click Notes, type a line and swipe up to return home. The notes stay in memory until you reset or reload.

**Experimental hardware support.** The test suite uses native WebRTC in local Chromium sessions, simulated serial replies and synthetic video. Physical iPhone compatibility, end-to-end latency, Bluetooth pairing, corporate networks and any particular cloud agent still need validation.

## Choose a setup

| Goal | What you need |
| --- | --- |
| Practice | A browser. No device permissions. |
| Type, click and swipe over USB | A finished dual-port CH9329 bridge with integrated USB serial, plus a compatible iPhone USB host adapter or hub. |
| Bluetooth input | A prepared Adafruit Feather nRF52840 Express plugged into Windows over USB and paired to iPhone over Bluetooth. |
| See the iPhone in Windows | A phone with wired display output, HDMI adapter or hub, HDMI cable and UVC capture device recognized by Windows as a camera. |
| Connect a browser guest | Try the practice phone. For a real phone, video allows viewing and an input adapter enables control. Choose live WebRTC or hosted snapshots. |

The desk needs no desktop application, extension or iPhone app. Windows must already recognize the devices and permit Web Serial. Use only accessories, sites and sharing permitted by your workplace. If your PC needs new drivers or blocks the feature, use an approved computer. A normal charging or sync cable alone cannot provide the keyboard, mouse or video interfaces.

## Local setup

The hosted page works in desktop Chrome or Edge. For standalone use, extract the entire local ZIP and open **Tandem.html**. If your browser restricts local files, use the HTTPS site or, on a machine with Node 22+ already available, run `node serve.mjs` inside the extracted folder and open [the loopback desk](http://127.0.0.1:8792/tandem/). The server listens only on 127.0.0.1. Ctrl+C stops it.

1. Enable **Settings → Accessibility → Touch → AssistiveTouch** on your iPhone. Set tracking sensitivity to taste. The secondary mouse button can be mapped to Home under Devices.
2. For a cable, connect the HID side of a CH9329 to the unlocked phone through a host adapter or powered hub. Connect the serial side to Windows. Check the manufacturer's power and port labels. Use composite keyboard and mouse, protocol mode, address 0 and a known serial speed. A bare UART module is insufficient.
3. Choose **USB cable**. Select 9,600 or 115,200 to match your adapter. Selecting a speed does not reprogram the bridge. Click **Connect adapter** and choose its COM port. For Bluetooth, see the [Feather instructions](feather/README.md) and use the kit in public/tandem. The board requires preparation once on a personal machine. Pair the phone and physically enable the board, then choose **Bluetooth**.
4. Choose **Control iPhone** to capture input. Move the AssistiveTouch cursor, click to tap, hold the left button and drag to swipe or turn the mouse wheel to scroll. Click an editable field before typing. Escape releases capture. Blur and hiding the page release local input. If a key ever sticks after hardware loss, unplug the HID side.
5. **Use trackpad** keeps the PC cursor visible. Move inside the workspace to steer the phone cursor. Click, drag and type there. Escape, a change of focus or a click outside the workspace releases input. The iPhone cursor moves relative to its starting point. Check it before clicking.

Direct typing uses physical keys. Match the iPhone hardware keyboard layout to your PC. **Type** accepts up to 160 US keyboard characters at a time. Windows and the browser keep some shortcuts. The app supports relative pointer movements and single-finger gestures. It cannot perform biometrics or multi-touch gestures.

### Video and performance

Look at the physical phone for the simplest setup. For video, connect a supported iPhone to a display adapter or powered hub with HDMI out. Connect the HDMI signal to a USB capture card on the PC. A laptop HDMI output cannot act as capture input. In wired mode, connect the HID side to the same hub. Choose **Add video** and select the capture card by name. The default camera can briefly activate while devices are identified. Examine the preview before use. Audio and desktop capture stay off. Protected video may appear blank.

Local input goes directly to the serial port. The app waits for one reply at a time, combines nearby moves and preserves button changes. A backlog over 32 reports stops input. The latency number measures adapter round trip. It excludes phone rendering, Bluetooth processing beyond the board, capture and network delay. Frame rate measures received preview frames.

### Test on a phone

Open **Input check** in the Screen panel. On your iPhone, scan the QR code or open the [phone test](https://jack-luo.com/tandem/check/). The page works without an app or permissions. It counts input on that page only. It cannot mirror your screen or establish a connection.

1. Connect the adapter and enable AssistiveTouch. Close the PC dialog and select **Use trackpad** or **Control iPhone**. With the iPhone test page in front, click and drag across its colored stripes, then type TEST. The counters tell you which events reached the page. Press Escape on the PC.
2. To measure delay, select **Add video** and confirm the feed. Keep the test page visible on your phone. Reopen **Input check** on the PC. When it detects the stripes, click **Send one space**. This sends a real space to whatever is focused on the iPhone. Never try it over another app.
3. Each sample starts with the PC button event and ends at the first observed video frame with reversed colors, confirmed on a second frame. The result includes adapter, phone browser and capture delay. It excludes physical mouse travel, monitor scan-out and any guest network time. Frame timing limits the precision. A missing response times out without a retry.
4. Take 20 to 30 samples for a median and 95th percentile. Samples reset when the dialog closes. Test USB and Bluetooth separately with the same screen and capture settings.

### Supervised browser or agent

- Try a practice session first. For hardware, verify the pointer is visible in the feed. Hide notifications. Anyone with control can interact with apps reachable on the unlocked phone and could record the feed. **Fit entire frame** shares the complete feed. **Crop to portrait** shares only its centered 6:13 area. Confirm the preview and keep the phone fixed. A change in video dimensions ends the shared session. Avoid credentials and sensitive apps.
- Choose **Invite guest** and send one trusted guest the private link. They select **Request access**. Compare the six digits over a trusted channel before you personally approve viewing or control. Decline any mismatch. The host sends no screen track before approval.
- In the local package use **Exchange codes manually**. The guest can open the link on the public site or use **Join with link** in a separate local copy. They return the response shown in their browser. Paste it into the host window. Manual pairing still needs peer connectivity.
- An agent needs an interactive browser with visual access. On the hosted site, expand **Invite a browser agent** after creating an invitation. Review and copy the instructions for one trusted agent. This includes the private link. You control where it goes and must approve access personally. WebRTC is required for live control. Ask it to open Notes, type “Tandem test”, swipe up and stop. Practice supports direct taps. On a real phone, use **Move pointer in steps**, **Click**, swipe arrows and **Type**. The directional buttons move 4, 24 or 96 relative mouse units. Positive mouse units move right and down. Inspect the new frame after each step. Video coordinates are not absolute touch coordinates.
- Keep both windows visible while sharing. **End session** revokes the grant. Escape also ends sharing outside dialogs and pointer capture. Hiding a tab, changing devices, losing the peer or reaching ten minutes ends access. A new invitation is required. There are no persistent agent accounts.

### Snapshot mode on the hosted website

If a cloud browser cannot use WebRTC, use **Invite guest → Create snapshot link** on the hosted site. Only use permitted networks. This is slower and requires explicit approval. Compare the six digits before sharing. The guest receives a still image after approval, after each action and when they choose Refresh snapshot. The guest round trip runs from the action request to receipt of the next image. It includes polling and does not measure the local input adapter. Wait for the image number to advance before the next action. Direct taps work on the practice phone. Use the named movement, click, swipe and text buttons for real devices. This mode does not forward held keys, continuous mouse movement or audio.

Snapshot sessions relay encrypted images and commands over HTTPS through Netlify. Browser Web Crypto creates a fresh P-256 key pair per side, exchanges public keys inside encrypted messages and uses AES-GCM for the snapshots and actions. Never send the invite to more than one guest. The host must check the displayed code. A single session slot holds the latest encrypted JPEG and one pending encrypted action. One-time commands are bound to the image number. Each side asks to clear the slot on exit. Access expires even if the browser closes unexpectedly. Ciphertext can remain in an expired slot until another session reuses it. Closing a session cannot recall an image already seen by a guest. The local package supports manual live pairing only.

### Privacy and network limits

Local commands and video stay in the browser and on the connected devices. Live guest sessions use WebRTC with Cloudflare STUN for network discovery. Direct peer connections can reveal network addresses. There is no TURN relay, so some corporate networks and cloud browsers cannot connect. The live pairing function handles encrypted session descriptions. Its key stays in the invitation fragment. Descriptions become inaccessible after two minutes. The host asks to clear them on acceptance or cancellation. Unclaimed ciphertext may remain until a storage slot is reused. Hosting providers can see ordinary request metadata. Manual pairing skips the mailbox.

## Development and validation

From the website directory with the project dependencies installed, run `node --test tandem/tests/*.test.mjs`, `python3 -B tandem/tests/firmware_test.py` and `node tandem/tests/browser.mjs`. Set CHROMIUM_PATH to a Chromium binary if needed. Rebuild downloads with `python3 tandem/package.py path/to/adafruit_circuitpython_ble-10.1.5-py3-none-any.whl`. Obtain the wheel with `python3 -m pip download --only-binary=:all: --no-deps adafruit-circuitpython-ble==10.1.5`. The packager verifies the pinned digest and uses esbuild. See [the test plan](PLAN.md) for physical checks.

[Apple pointer devices](https://support.apple.com/en-us/111775) · [Apple video output](https://support.apple.com/en-us/105099) · [Web Serial](https://developer.chrome.com/docs/capabilities/serial) · [WCH CH9329 protocol](https://www.wch.cn/uploads/file/20190508/1557278355473027.pdf) · [Feather](https://circuitpython.org/board/feather_nrf52840_express/)
