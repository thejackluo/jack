"""CircuitPython 10.x, Feather nRF52840 Express."""
import time
import board
import digitalio
import storage
import usb_cdc
import usb_hid
import usb_midi

# Only the phone receives HID. The Windows side uses USB serial.
usb_hid.disable()
usb_midi.disable()
with digitalio.DigitalInOut(board.SWITCH) as switch, digitalio.DigitalInOut(board.LED) as led:
    switch.switch_to_input(pull=digitalio.Pull.UP)
    led.switch_to_output(value=True)
    time.sleep(1.7)
    edit = not switch.value
    led.value = False
if not edit:
    storage.disable_usb_drive()
usb_cdc.enable(console=edit, data=not edit)
