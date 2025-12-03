# Video Call Feature Documentation

**Date:** December 3, 2025
**Module:** Online Consultation
**Status:** Implemented

## Overview

The Video Call feature allows Staff (Agents) and Customers (Guests) to conduct online consultations directly within the IVY Spa platform. It utilizes WebRTC for peer-to-peer video/audio and Socket.io for signaling and real-time interactions.

## Key Features

### 1. Branding & UI
- **Theme:** Fully aligned with IVY Spa's "Tiffany Luxury" design system.
- **Colors:**
  - Background: Snow White (`#FFFAFB`)
  - Text: Ink Black (`#2B2C28`)
  - Accents/Primary Actions: Tiffany Blue (`#0ABAB5`)
  - Destructive Actions: Red (`#EF4444`)
- **Layout:**
  - Clean, modern interface with rounded corners and soft shadows.
  - Floating control bar for easy access to actions.
  - Responsive grid for video streams.

### 2. Real-time Communication
- **Video/Audio:** High-quality peer-to-peer streaming via WebRTC.
- **Chat:** Integrated real-time chat sidebar for text communication during calls.
- **Screen Sharing:** Ability to share screen content with the other participant.

### 3. Interactive Emojis
- **Functionality:** Users can send floating emojis (👍, ❤️, 😂, 😮, 😢, 👏) to express reactions.
- **Animation:** Emojis float up from the bottom of the screen and fade out, synchronized across both participants via Socket.io.

### 4. Recording
- **Client-side Recording:** Allows recording of the session directly in the browser.
- **Modes:**
  - **Video + Audio:** Records the combined stream (Remote Video + Remote Audio + Local Audio).
  - **Audio Only:** Records only the audio tracks.
- **Quality Settings:**
  - **High:** 2.5 Mbps
  - **Standard:** 1 Mbps (Default)
  - **Low:** 0.5 Mbps
- **Compatibility:** Dynamically checks for supported codecs (`VP9`, `VP8`, or default `video/webm`) to ensure browser compatibility.
- **Output:** Automatically downloads a `.webm` file upon stopping the recording.

## Technical Implementation

### Components
- **`VideoCall.tsx`:** Main component handling WebRTC connection, UI rendering, and feature logic.
- **`socket-server.js`:** Custom Socket.io server handling signaling (`calluser`, `answercall`, `ice-candidate`) and events (`chat_message`, `send_emoji`).

### Events
| Event Name | Payload | Description |
| :--- | :--- | :--- |
| `chat_message` | `{ to, message: { sender, text } }` | Sends a text message to the peer. |
| `send_emoji` | `{ to, emoji }` | Triggers a floating emoji animation on the peer's screen. |

### Recording Logic
The recording logic uses the `MediaRecorder` API. It creates a mixed `MediaStream` combining:
1. Remote Video Track (if Video mode)
2. Remote Audio Track
3. Local Audio Track (to ensure the recorder hears their own voice)

It handles "Device Not Found" errors by checking stream availability before starting.

## Usage Guide

1. **Starting a Call:**
   - Staff initiates call from the Dashboard or Booking details.
   - Guest joins via the provided link.
2. **During Call:**
   - Use the control bar to toggle Mic/Camera.
   - Click "Chat" to open the sidebar.
   - Click "Smile" icon to send emojis.
   - Click "Record" (Circle icon) to start recording.
3. **Ending Call:**
   - Click the Red Phone button to disconnect.

## Future Improvements
- [ ] Cloud storage for recordings (currently local download).
- [ ] Background blur/replacement.
- [ ] Multi-party calls (currently 1-on-1).
