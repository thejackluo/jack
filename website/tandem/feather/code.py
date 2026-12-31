"""Enable input only with a paired Bluetooth peer and physical consent."""
import board
import digitalio
import time
import usb_cdc
from adafruit_ble import BLERadio
from adafruit_ble.advertising.standard import ProvideServicesAdvertisement
from adafruit_ble.services.standard.hid import HIDService
from adafruit_ble.services.standard.device_info import DeviceInfoService
from tandem import Reports


def run(port):
    button = digitalio.DigitalInOut(board.SWITCH)
    button.switch_to_input(pull=digitalio.Pull.UP)
    led = digitalio.DigitalInOut(board.LED)
    led.switch_to_output(value=False)
    port.timeout = 0
    port.write_timeout = 0.1
    ble = BLERadio()
    ble.name = "Tandem"
    hid = HIDService()
    info = DeviceInfoService(manufacturer="Tandem", model_number="Feather v1")
    ad = ProvideServicesAdvertisement(hid)
    ad.appearance = 961
    devices = {d.usage: d for d in hid.devices if d.usage_page == 1}
    link = Reports(devices[6], devices[2])
    peer = None
    enabled = False
    last_press = -1
    down = False
    was_open = False
    while True:
        now = time.monotonic()
        try:
            if not ble.connected and not ble.advertising:
                ble.start_advertising(ad)
            peers = ble.connections
            current = peers[0] if len(peers) == 1 and peers[0].paired else None
            if current is not peer:
                link.stop()
                peer = current
                enabled = False
            pressed = not button.value
            if pressed and not down and now-last_press > 0.35 and peer:
                enabled = not enabled
                last_press = now
            down = pressed
            opened = port.connected
            if not opened and was_open:
                enabled = False
                port.reset_input_buffer()
            was_open = opened
            led.value = enabled or (peer is not None and int(now*2) % 2 == 0)
            active = bool(peer and enabled and opened)
            link.tick(active, now)
            if opened and port.in_waiting:
                data = port.read(min(port.in_waiting, 64))
                if data:
                    answer = link.feed(data, active, now)
                    if answer:
                        port.write(answer)
        except (OSError, RuntimeError, ValueError):
            enabled = False
            link.stop()
            time.sleep(0.1)
        time.sleep(0.002)


if usb_cdc.data is not None:
    run(usb_cdc.data)
