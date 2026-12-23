# Bot Village

Consumer iOS MVP that visualizes AI agents as tiny clay characters living in a cozy overhead village.

## Setup

```bash
npm install
npx expo start
```

Open the project in Expo Go, or press `i` for the iOS simulator.

## What’s in this MVP

- **Town** — full-bleed organic village map with pan / pinch / double-tap reset, 12 bots, and the `You` character
- **Inbox** — items waiting on you, with jump-to-bot and send-home actions
- **Settings** — read-only demo controls for the walking / working state machine

On first launch, Scout is selected, Pip and other villagers are working, Quill and Sage are waiting on you, and ambient activity keeps the town moving. Use **Settings → Animation demo controls** (or long-press **You**) to trigger walks.

## VillageCanvas isolation

The village renderer lives in `src/components/village/VillageCanvas.tsx`. It receives the bot list, selection, and callbacks, and owns camera gestures internally. Town HUD, Zustand state, and tab navigation do not draw sprites themselves. A later Skia renderer can replace `VillageCanvas` without rewriting the store, inspector, composer, or tabs.

Layout coordinates use the 393×852 design space from the handoff (`layout.py`), then scale with a cover fit so sprites stay anchored to cottages on different iPhone sizes.

## Checks

```bash
npx tsc --noEmit
npx expo export --platform ios
```
