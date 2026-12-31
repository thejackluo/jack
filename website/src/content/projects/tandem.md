---
title: 'Tandem'
role: 'Designer and developer'
tech: ['WebRTC', 'Web Crypto', 'Matrix', 'JavaScript', 'Netlify Functions']
summary: 'Use a desktop keyboard for messages and browse screenshots shared from an iPhone.'
description: 'Pair two browsers with a QR code or try a desktop text inbox for Instagram conversations synced through Beeper Cloud.'
startDate: 2026-12-31
status: 'Ongoing'
category: 'Productivity'
gallery:
  - src: '/media/tandem.webp'
    alt: 'Tandem in a desktop browser with a QR code for opening the site on an iPhone'
    caption: 'Open Tandem on your computer to generate your own private code.'
  - src: '/media/tandem-desk-inbox.webp'
    alt: 'Tandem Inbox with a chat list, sample conversation and keyboard composer'
    caption: 'The sample inbox runs in this tab. The live beta requires a compatible Beeper account.'
  - src: '/media/tandem-instagram.webp'
    alt: 'A message shared from an iPhone, a reply drafted on the computer and confirmation that the phone copied it'
    caption: 'The computer shows when my iPhone receives a reply and when I copy it.'
links:
  - label: 'Open Tandem'
    url: 'https://jack-luo.com/tandem/'
  - label: 'Inbox beta'
    url: 'https://jack-luo.com/tandem-inbox/'
  - label: 'Send drafts to iPhone'
    url: 'https://jack-luo.com/tandem/instagram/'
  - label: 'Source code'
    url: 'https://github.com/thejackluo/jack/tree/main/website/tandem'
---

I wanted to use the keyboard on my desk to write something long on my phone. The first version took an entire diagram to explain. Now I open [Tandem](https://jack-luo.com/tandem/) on my computer and scan one code with my iPhone.

### One scan, two browsers

Open the link in Safari and check that both screens show the same six digits. Pick what to share. Type on either device and the other follows along. Scroll through a long draft on the computer and the phone scrolls with it. A link stays put until you choose to open it.

### A separate inbox for the computer

[Tandem Inbox](https://jack-luo.com/tandem-inbox/) is a browser client for existing Instagram text chats on Beeper Cloud. Start with the sample inbox to try keyboard search, drafts and replies without an account. The connected beta needs a separate Beeper Matrix sign-in and may require verification on another device. Available chats and history depend on what Beeper can sync and decrypt.

The browser connects directly to Beeper. Its Matrix session can receive conversations from all connected networks, even though the interface filters the list to Instagram. Use it only on a trusted computer where this is allowed. Sign out when you leave.

### Send a draft to my phone

I keep Instagram on my iPhone. I open [Instagram replies](https://jack-luo.com/tandem/instagram/) on my computer and scan the code. If I want a message beside my draft, I paste it into Tandem on my phone and tap **Show on PC**.

I write with my keyboard and press **Ctrl + Enter**. The first check tells me my iPhone has the draft. The next one lights up when I tap **Copy reply** in Safari. I switch to Instagram, check the chat and paste it in. I still tap Send myself.

### What the computer can see

Where Safari offers screen sharing, you decide when it starts and stops. iOS may pause the feed or hide content. I can also choose up to twelve screenshots at once, then use my mouse or arrow keys on the computer to flip through them, zoom in and pan. The phone shares only those images. A Windows webpage can show the stream, but iOS keeps taps, swipes and typing inside other apps under your control. Copy a draft on the phone or send it through the iOS share sheet.

### Under the hood

The QR code carries a one-time key in the link fragment. It expires for pairing after three minutes. WebRTC carries live video and text directly when possible. If the network blocks it, the browsers exchange encrypted text and, while sharing, periodic screen previews through a relay. For replies, the relay also keeps the latest encrypted draft while I briefly switch apps. Either device can disconnect. A session ends after 20 minutes.

A browser agent can be the computer side of that same pair. Only connect to a browser you trust with everything visible while sharing.
