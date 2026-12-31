# Tandem v0.4

The hosted app pairs two browsers without an adapter.

1. Verify a fresh QR and a three-minute countdown. Scan on a physical iPhone, verify both codes and test consent and cancellation.
2. Send a link and long draft in both directions. Check scroll following, Copy, Share and explicit link opening. No text or requests should reach other apps automatically.
3. Test Safari with and without screen capture support. Confirm actual video content, rotation, switching apps, browser stop controls, mute, resume and end. Check the encrypted preview fallback when WebRTC is blocked and test sending one image without capture.
4. Compare time from keystroke to visible text on a direct connection and on the relay. Check that leaving either page ends sharing and a second phone cannot join.
5. On a PC with access to Tandem alone, open Instagram replies and scan with the iPhone. Check that the PC never contacts Instagram and never receives private chats automatically. Transfer a draft using Ctrl + Enter, confirm receipt on the PC, then use Copy reply on the phone. Check that the status advances only after each action.
6. Switch to Instagram, return to Safari and check that a newer revision replaces the last one. Check clipboard denial, backgrounding, a failed chat shortcut and a phone absence longer than five minutes. Verify that only the user can send the message in Instagram.

Browser tests use Chromium and synthetic video. They cannot establish actual iPhone screen availability or end-to-end latency.

## Archived plan for Tandem v0.2

The first task is typing on an unlocked iPhone with the keyboard already on a Windows desk. Use pointer lock for the whole mouse or the windowed trackpad to work alongside Windows. A single press of Escape gives the operator their pointer back.

1. Keep local input independent of video. Send keyboard and relative pointer reports through Web Serial, either to a wired CH9329 or a Feather speaking BLE HID to the phone. Require an adapter status response. Preserve button transitions while combining consecutive moves.
2. Keep input deliberate. Capture on request, release on blur, exit, disconnect or guest revocation. Practice against a simulated phone before attaching any devices.
3. Offer optional USB video. Preview only an explicitly selected device. Never request microphone or desktop capture. Display preview frame rate and serial command round trip separately.
4. Allow one temporary guest. Compare connection codes before attaching a screen track, then grant viewing or control. Restrict input to validated actions and cap the session at ten minutes. Use live WebRTC when available. Offer an opt-in encrypted snapshot after each action for cloud browsers without peer connections.
5. Test simulated adapters, real WebRTC browser peers, the offline desk and the portfolio entry. With physical hardware, first verify USB enumeration, BLE consent, cursor visibility, device removal and reconnection. Measure actual input-to-display delay separately for local control, capture and guest control.

## Browser checks

Check the phone page at /tandem/check/. The test harness routes rendered pixels through synthetic capture, verifies real stripe flips and drops timeouts without resending. Check both guest modes for pixels outside the portrait crop. Burst tests check button transitions and movement totals. No physical latency estimate comes from the browser fixture.

## Next experiments

Compare 30 samples per path with Input check at each supported serial speed and over BLE. Cross-check with a high-speed camera. Check portrait and landscape output across capture cards. Test the intended cloud agent on a disposable practice session first.
