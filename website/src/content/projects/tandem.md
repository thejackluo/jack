---
title: 'Tandem'
role: 'Designer and developer'
tech: ['WebRTC', 'Web Crypto', 'JavaScript', 'Netlify Functions']
summary: 'Scan a code to connect an iPhone to a computer browser.'
description: 'Share a screen where Safari supports it, send a screenshot or type on your computer and pick up the text on your iPhone. Both devices use the browser.'
startDate: 2026-12-31
status: 'Ongoing'
category: 'Productivity'
gallery:
  - src: '/media/tandem.webp'
    alt: 'Tandem in a desktop browser with a QR code for opening the site on an iPhone'
    caption: 'Open Tandem on your computer to generate your own private code.'
links:
  - label: 'Open Tandem'
    url: 'https://jack-luo.com/tandem/'
  - label: 'Source code'
    url: 'https://github.com/thejackluo/jack/tree/main/website/tandem'
---

I wanted to use the keyboard on my desk to write something long on my phone. The first version took an entire diagram to explain. Now I open [Tandem](https://jack-luo.com/tandem/) on my computer and scan one code with my iPhone.

### One scan, two browsers

Open the link in Safari and check that both screens show the same six digits. Pick what to share. Type on either device and the other follows along. Scroll through a long draft on the computer and the phone scrolls with it. A link stays put until you choose to open it.

### What the computer can see

Where Safari offers screen sharing, you decide when it starts and stops. iOS may pause the feed or hide content. You can also send a screenshot. A Windows webpage can show the stream, but iOS keeps taps, swipes and typing inside other apps under your control. Copy a draft on the phone or send it through the iOS share sheet.

### Under the hood

The QR code carries a one-time key in the link fragment. It expires for pairing after three minutes. WebRTC carries live video and text directly when possible. If the network blocks it, the browsers exchange encrypted text and, while sharing, periodic screen previews through a relay. Either device can disconnect. A session ends after 20 minutes.

A browser agent can be the computer side of that same pair. Only connect to a browser you trust with everything visible while sharing.
