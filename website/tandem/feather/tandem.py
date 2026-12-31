"""Bounded USB serial parser for the Tandem Feather. No stored commands."""


def reply(cmd, data):
    raw = bytes((87, 171, 0, cmd | 128, len(data))) + data
    return raw + bytes((sum(raw) & 255,))


class Reports:
    def __init__(self, keyboard, mouse):
        self.keyboard = keyboard
        self.mouse = mouse
        self.buffer = bytearray()
        self.verified = False
        self.last = 0

    def stop(self):
        if self.verified:
            self.verified = False
            for device, count in ((self.keyboard, 8), (self.mouse, 4)):
                try:
                    device.send_report(bytes(count))
                except (OSError, RuntimeError):
                    pass
        self.buffer = bytearray()

    def tick(self, active, now):
        if self.verified and (not active or now - self.last > 1.8):
            self.stop()

    def feed(self, chunk, active, now):
        self.tick(active, now)
        self.buffer.extend(chunk)
        out = b""
        while len(self.buffer) >= 6:
            b = self.buffer
            n = b[4] + 6
            if n > 14 or b[0:3] != b"\x57\xab\x00":
                del b[0]
                continue
            if len(b) < n:
                break
            if sum(b[:n-1]) & 255 != b[n-1]:
                del b[0]
                continue
            cmd, body = b[3], bytes(b[5:n-1])
            del b[:n]
            if cmd == 0x31 and not body:
                self.verified = active
                self.last = now
                out += reply(cmd, bytes((1, int(active), 0)) + b"TNDM\x01")
                continue
            if not active or not self.verified:
                out += reply(cmd, b"\x01")
                continue
            if cmd == 2 and len(body) == 8 and body[1] == 0:
                self.keyboard.send_report(body)
            elif cmd == 5 and len(body) == 5 and body[0] == 1 and body[1] < 8:
                self.mouse.send_report(body[1:])
            else:
                out += reply(cmd, b"\x01")
                continue
            self.last = now
            out += reply(cmd, b"\x00")
        return out
