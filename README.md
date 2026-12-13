# Privacy Policy

**Pin Canvas** is a personal, single-developer project built by Savino Grieg C. Villamayor. It's an infinite, pannable, zoomable canvas for collecting images — either your own Pinterest pins (once Pinterest access is approved) or images you add directly, by pasting a link, dragging an image in, or uploading a file. This policy explains what each part of Pin Canvas accesses and how that data is used.

_Last updated: 2026-12-13_

## 1. The Pinterest-connected canvas (in progress)

When you connect your Pinterest account, Pin Canvas uses Pinterest's official OAuth login to request your permission, then accesses only:

- Your own boards (names, descriptions, pin counts)
- Pins saved to your own boards (images, titles, links)
- Basic account info needed to complete the login (via the `user_accounts:read` scope)

Pin Canvas never accesses another Pinterest user's boards or pins, never posts, edits, or deletes anything on your Pinterest account (the app only requests read access), and never uses your pins for ad targeting or profiling. Your Pinterest access token is stored only for as long as needed to keep you signed in during your session. Pin data fetched this way is used solely to render your own pins onto the app's canvas view; you can end your session at any time, which removes the stored token.

## 2. The link-paste and drag-and-drop tools

Pin Canvas also includes tools that are independent of the Pinterest OAuth flow above and never call the Pinterest API:

- A page where you paste a link: it fetches a preview (title and image) for that page using a third-party preview service (microlink.io), so Pin Canvas can show something more than a bare URL.
- A page (and the main website's canvas) where you drag an image in from another window, or upload a file from your device: the image is resized and compressed on your own device before it's saved, and is never sent to Pinterest or to any ad or analytics service.
- A phone-friendly "add a pin" page that can also receive a link shared directly from Pinterest's own share sheet (via the Web Share Target API), so a link never has to be copied and pasted by hand.

## 3. Where pins from these tools are stored

Pins added through the link-paste, drag-and-drop, or upload tools are stored in a Firebase (Firestore) database used solely by Pin Canvas, so the same board can sync across your own devices in real time. Access to that database is gated behind anonymous authentication; it holds only the pin data you add (image, title, link, and position on the canvas) — no account, profile, or personal-identity information is collected or required to use these tools. These pages are hosted at pincanvas.site and its GitHub Pages subpaths.

## 4. Data sharing with third parties

Pin Canvas does not sell, rent, or share your data with advertisers or other third parties. The only outside services it communicates with are: Pinterest itself (via its own official API, for the OAuth-connected canvas described in section 1), the link-preview service used solely to fetch a title/image for a pasted link, and Firebase (Google), which hosts the pin database described in section 3.

## 5. Your controls

You can revoke Pin Canvas's access to your Pinterest account at any time from your Pinterest account settings (Settings > Security and apps in the Pinterest app or website), which immediately cuts off the app's ability to read your data. For pins added through the link-paste, drag-and-drop, or upload tools, you can remove any pin directly from the board, or clear the whole board from the canvas toolbar. You can also request that any data associated with your use of the app be deleted by contacting the developer using the information below.

## Changes to this policy and contact

This policy may be updated as the app develops; the date at the top of this page reflects the latest revision. For questions about this policy or your data, contact Savino Grieg C. Villamayor at **DeveloperSavino08@gmail.com**.

## Link
Viewer : https://vinotoyo24.github.io/PinBoard/PinBoard/pin-canvas/cloud-moodboard/viewer.html
Import : https://vinotoyo24.github.io/PinBoard/PinBoard/pin-canvas/cloud-moodboard/add.html
Website : https://vinotoyo24.github.io/PinBoard/PinBoard/pin-canvas/website/index.html
