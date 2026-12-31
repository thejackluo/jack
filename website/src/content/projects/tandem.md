---
title: 'Tandem'
role: 'Designer and developer'
tech: ['Web Serial', 'WebRTC', 'Bluetooth LE', 'CircuitPython']
summary: 'Can the mouse and keyboard on my desk work with my iPhone, too?'
description: 'An experimental browser desk for a nearby iPhone. Choose a USB or Bluetooth input bridge, add a video capture card and invite a second browser for a supervised session.'
startDate: 2026-12-31
status: 'Ongoing'
category: 'Productivity'
gallery:
  - src: '/media/tandem.webp'
    alt: 'The Tandem practice phone showing a mountain sunset beside a USB connection diagram and pointer controls'
    caption: 'The practice phone runs in a canvas. Open Notes and start typing, or drag the sky to change scenes.'
links:
  - label: 'Open Tandem'
    url: 'https://jack-luo.com/tandem/'
  - label: 'iPhone input check'
    url: 'https://jack-luo.com/tandem/check/'
  - label: 'Hardware guide'
    url: 'https://github.com/thejackluo/jack/tree/main/website/tandem'
---

I wanted to type a reply on my phone with the keyboard already under my hands. I also wanted one key to get me back to work. In Tandem, that key is Escape.

### Why there are two connections

The iPhone needs to see a keyboard and mouse. I can give it the whole mouse or steer the phone cursor within the Tandem window while I work on the PC. A small adapter takes input from a browser tab and speaks to the phone over USB or Bluetooth. I can leave the phone on a stand and skip video entirely. To see the screen in the browser, I can add an HDMI capture card.

Speed matters most while dragging. The page combines nearby pointer movements while the adapter is busy and keeps button changes in order. The latency readout measures the time until the adapter replies. The screen takes additional time to update. To measure that too, I built a [phone check](https://jack-luo.com/tandem/check/) with colored stripes. A space key flips the colors. The desk watches the capture feed for that change and measures how long it took.

### One guest at a time

A second browser can request a short session. We compare a six-digit code, then I choose whether the guest can watch or also type, scroll and swipe. A browser agent can use a live WebRTC connection or request a fresh snapshot after each action. Snapshot mode is slower, but it also works in browsers without real-time video. I can share just the portrait crop and end the session from my desk.

### Try it without hardware

[Open Tandem](https://jack-luo.com/tandem/) and click Notes on the practice phone. Type a line, swipe up to go home, then invite a guest to try the same thing. The USB and Bluetooth paths are experimental and still need physical iPhone testing.
