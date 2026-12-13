# Privacy Policy

**Pin Canvas** is a personal, single-developer project built by Me. It lets a signed-in Pinterest user view their own board's pins on a pannable, zoomable infinite canvas instead of Pinterest's standard grid layout. This policy explains what data the app accesses and how it is used.

_Last updated: 2026-12-13_

## What data we access

When you connect your Pinterest account, Pin Canvas uses Pinterest's official OAuth login to request your permission, then accesses only:

- Your own boards (names, descriptions, pin counts)
- Pins saved to your own boards (images, titles, links)
- Basic account info needed to complete the login (via the `user_accounts:read` scope)

Pin Canvas never accesses another Pinterest user's boards or pins. It only ever reads data belonging to the account that signs in and grants permission.

## How your data is used

Your board and pin data is used solely to render your own pins onto the app's canvas view for you to browse. Pin Canvas does not:

- Sell, rent, or share your Pinterest data with advertisers or other third parties
- Use your pins for ad targeting or profiling
- Post, edit, or delete anything on your Pinterest account (the app only requests read access)

## Data storage and retention

Your Pinterest access token is stored only for as long as needed to keep you signed in during your session, and is used solely to make the API calls described above. Pin data (your boards and pins) is fetched on demand and used to display the canvas; it is not permanently stored in a separate database at this time. You can end your session at any time, which removes the stored token.

## Data sharing with third parties

Pin Canvas does not share your data with any third party. The only outside service it communicates with is Pinterest itself, via Pinterest's own official API, in order to retrieve the boards and pins you've authorized.

## Your controls

You can revoke Pin Canvas's access to your Pinterest account at any time from your Pinterest account settings (Settings > Security and apps in the Pinterest app or website), which immediately cuts off the app's ability to read your data. You can also request that any data associated with your account be deleted by contacting the developer using the information below.

## Changes to this policy and contact

This policy may be updated as the app develops; the date at the top of this page reflects the latest revision. For questions about this policy or your data, contact Savino Grieg C. Villamayor at **DeveloperSavino08@gmail.com**.

## Link
Viewer : https://vinotoyo24.github.io/PinBoard/PinBoard/pin-canvas/cloud-moodboard/viewer.html
Import : https://vinotoyo24.github.io/PinBoard/PinBoard/pin-canvas/cloud-moodboard/add.html
