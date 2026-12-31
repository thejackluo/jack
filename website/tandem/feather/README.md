# Bluetooth kit · Adafruit Feather nRF52840 Express

Experimental firmware for a dedicated board. Only the Bluetooth side sends keyboard and mouse reports. Windows uses the serial data port. The board provides input only. For video, use a separate capture device.

1. On a personal machine, back up the board. Install the current [CircuitPython 10.x build for the Feather nRF52840 Express](https://circuitpython.org/board/feather_nrf52840_express/) following the board guide.
2. Extract this ZIP. Copy the contents of the CIRCUITPY folder to the root of the board’s CIRCUITPY drive. Copy lib and tandem.py first, code.py next, boot.py last. Eject and power cycle.
3. Leave the user switch alone at startup. Normal mode exposes a USB serial port and disables MIDI, storage, the console and USB HID. On an approved Windows machine, plug the Feather into USB using a data cable. If a driver is missing, use a machine that already supports the board.
4. Pair Tandem in the iPhone Bluetooth settings. Enable Settings → Accessibility → Touch → AssistiveTouch. A blinking red LED indicates one paired phone. Verify this is your phone and press the user switch once. A steady light enables input. If an unexpected device pairs, stop and clear the Bluetooth bonds following the board’s guide.
5. Select Bluetooth in Tandem. Click Connect adapter and choose the board’s serial port. Click Control iPhone. Escape returns to the PC. The user switch disables input. Disconnection requires another press before reuse. A stalled serial connection sends neutral reports after 1.8 seconds.
6. To edit, tap reset first. Hold the user switch during the initial red LED light until it turns off. Edit mode exposes storage and the console with input inactive. Avoid holding the switch during reset. Refer to the board’s safe-mode instructions if necessary.

The report parser has simulated tests. Physical pairing, reconnection and latency still need testing. Use disposable text first.

The kit bundles [Adafruit CircuitPython BLE](https://github.com/adafruit/Adafruit_CircuitPython_BLE) 10.1.5 under the included MIT license. CircuitPython itself is installed separately.
