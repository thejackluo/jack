import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'feather'))
from tandem import Reports, reply


class Device:
    def __init__(self):
        self.sent = []

    def send_report(self, data):
        self.sent.append(bytes(data))


hello = bytes.fromhex("57 ab 00 31 00 33")
key = bytes.fromhex("57 ab 00 02 08 00 00 04 00 00 00 00 00 10")
drag = bytes.fromhex("57 ab 00 05 05 01 01 00 00 00 0e")


class Firmware(unittest.TestCase):
    def setUp(self):
        self.k, self.m = Device(), Device()
        self.bridge = Reports(self.k, self.m)

    def test_requires_both_consent_and_handshake(self):
        self.bridge.feed(hello, False, 0)
        self.bridge.feed(key, True, 0.1)
        self.assertFalse(self.k.sent)
        result = self.bridge.feed(hello, True, 1)
        self.assertEqual(result, reply(49, b'\1\1\0TNDM\1'))
        self.bridge.feed(key, False, 2)
        self.assertEqual(self.k.sent, [bytes(8)])
        self.assertEqual(self.m.sent, [bytes(4)])

    def test_partial_frames_and_watchdog(self):
        self.bridge.feed(b'noise' + hello[:3], True, 0)
        self.bridge.feed(hello[3:] + key + drag, True, .2)
        self.assertEqual(self.k.sent[-1], key[5:-1])
        self.assertEqual(self.m.sent[-1], drag[6:-1])
        self.bridge.tick(True, 2.1)
        self.assertEqual(self.k.sent[-1], bytes(8))
        self.assertEqual(self.m.sent[-1], bytes(4))
        self.bridge.feed(key, True, 2.2)
        self.assertEqual(len(self.k.sent), 2)

    def test_bad_checksum_and_unknown_command(self):
        self.bridge.feed(hello, True, 0)
        self.bridge.feed(key[:-1] + b'\x11', True, .1)
        self.bridge.feed(bytes.fromhex('57 ab 00 04 00 06'), True, .2)
        self.assertFalse(self.k.sent or self.m.sent)
        self.assertLess(len(self.bridge.buffer), 14)


if __name__ == '__main__':
    unittest.main()
