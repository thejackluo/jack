---
title: 'Tandem'
role: 'Designer and developer'
tech: ['WebRTC', 'Web Crypto', 'Matrix', 'JavaScript', 'Netlify Functions']
summary: 'A free web inbox for Instagram, WhatsApp and Discord, without the feed.'
description: 'Reply to messages without opening Reels or Explore. Tandem connects directly to Beeper Cloud over Matrix, with temporary sessions and optional encrypted storage in your browser.'
startDate: 2026-12-31
status: 'Ongoing'
category: 'Productivity'
gallery:
  - src: '/media/tandem-web-inbox.jpg'
    alt: 'Tandem Inbox showing a sample group chat with a photo, replies, reactions and filters for Instagram, WhatsApp and Discord'
    caption: 'Try the sample inbox without an account. Press Ctrl + K to find a chat across all three networks.'
  - src: '/media/tandem.webp'
    alt: 'Tandem in a desktop browser with a QR code for opening the site on an iPhone'
    caption: 'Open Tandem on your computer to generate your own private code.'
  - src: '/media/tandem-instagram.webp'
    alt: 'A message shared from an iPhone, a reply drafted on the computer and confirmation that the phone copied it'
    caption: 'The computer shows when my iPhone receives a reply and when I copy it.'
links:
  - label: 'Open the inbox'
    url: 'https://jack-luo.com/tandem-inbox/'
  - label: 'Pair an iPhone'
    url: 'https://jack-luo.com/tandem/'
  - label: 'Send drafts to iPhone'
    url: 'https://jack-luo.com/tandem/instagram/'
  - label: 'Inbox source'
    url: 'https://github.com/thejackluo/jack/tree/main/website/public/tandem-inbox'
---

I wanted to reply to a friend on Instagram without getting pulled into Reels. I built [Tandem](https://jack-luo.com/tandem-inbox/) so I could get straight to the conversation and close the tab when I was done.

### A shortcut to the people you came for

Press **Ctrl + K**, type a friend’s name, and hit **Enter**. You can reply, react, or paste a photo from your clipboard. Instagram, WhatsApp and Discord share one inbox. There’s no feed, Explore page or autoplay queue. If someone sends a Reel, you decide whether to open it.

Tandem asks for just five recent events per chat to start. Scroll up for older messages. The first sync can still take a while on a large account. On my own computer I can save recent chats and drafts locally, so the next time I open the tab I can start reading while Beeper reconnects.

### Try it for free

[Open Tandem Inbox](https://jack-luo.com/tandem-inbox/) and choose **Try sample inbox**. It runs in your browser with fictional chats. There’s nothing to install and you don’t need an account to try it.

For your own chats, link a supported account in Beeper Cloud, then follow **Setup guide** in Tandem to create a separate Matrix password. Choose **Connect Beeper** and sign in with your Beeper username. Tandem is free. Beeper has its own [free plan and account limits](https://help.beeper.com/en_US/beeper-plus/account-limits-everything-you-need-to-know). You can use existing conversations that Beeper makes available to this device.

### Where your messages go

I built Tandem on [Matrix](https://matrix.org/about/), an open protocol for decentralized messaging. This version uses Beeper as its server. Your browser connects directly to Beeper, so my website serves the app without collecting your password or messages. [Beeper Cloud](https://help.beeper.com/en_US/troubleshooting/beeper-on-device-vs-beeper-cloud-what-goes-to-beeper-servers) processes messages as it connects to each network. It can sync chats from across your account to the browser, including chats Tandem filters out of view.

Sessions are temporary by default. **Keep me signed in** encrypts saved chats and drafts in this browser, and anyone using the same browser profile can reopen them. Use it only on a trusted device. **Sign out** clears the local copy. Sharing read receipts is opt-in.

### Pair an iPhone without Beeper

Tandem started as a way to type on my phone with a desktop keyboard. That tool still works on its own. [Pair your iPhone](https://jack-luo.com/tandem/), scan the QR code in Safari, and check that both screens show the same six digits. You can share drafts, links and screenshots between the two browsers.

### Send a draft to my phone

I keep Instagram on my iPhone. I open [Instagram replies](https://jack-luo.com/tandem/instagram/) on my computer and scan the code. If I want a message beside my draft, I paste it into Tandem on my phone and tap **Show on PC**.

I write with my keyboard and press **Ctrl + Enter**. The first check tells me my iPhone has the draft. The next one lights up when I tap **Copy reply** in Safari. I switch to Instagram, check the chat and paste it in. I still tap Send myself.

### What the computer can see

Where Safari offers screen sharing, you decide when it starts and stops. iOS may pause the feed or hide content. I can also choose up to twelve screenshots at once, then use my mouse or arrow keys on the computer to flip through them, zoom in and pan. The phone shares only those images. A Windows webpage can show the stream, but iOS keeps taps, swipes and typing inside other apps under your control. Copy a draft on the phone or send it through the iOS share sheet.

### How pairing works

The QR code carries a one-time key in the link fragment. It expires for pairing after three minutes. WebRTC carries live video and text directly when possible. If the network blocks it, the browsers exchange encrypted text and, while sharing, periodic screen previews through a relay. For replies, the relay also keeps the latest encrypted draft while I briefly switch apps. Either device can disconnect. A session ends after 20 minutes.

A browser agent can be the computer side of that same pair. Only connect to a browser you trust with everything visible while sharing.
