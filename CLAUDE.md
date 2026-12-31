# AI-assisted video editor (name not decided, folder: video-editor)

## About me
3rd year B.Tech CS student. Know HTML, CSS, JS, React, Tailwind, basic MERN, mostly from tutorials.
Goal: learn, and be able to explain and maintain every part. Also a resume project.
Time: about 20 days, 5-6 hours a day. Windows.

## How to work with me
- For each task: explain what and why, give alternatives, recommend one, WAIT for my approval.
- Then implement one small step, explain the code, test it, and suggest a commit.
- Tell me when my idea is wrong or inefficient.
- Don't add unapproved features or dependencies, or change unrelated code.
- Use simple English.
- Write more comments in the code than usual, in very easy English. Explain what each step does and why, with small examples.

## Version 1
- Home page: "New workspace" or "Demo" (preloaded 30s video). Same editor for both.
- Layout: preview in the middle, AI chat on the right, timeline at the bottom.
- Timeline tracks: video, captions, voice waveform, music.
- Trim, split, merge (rejoin pieces of a split), undo/redo, captions, simple zoom, volume/mute, add a song.
- Timeline zoom: a slider makes the clips look longer or shorter. It never changes the video.
- Combine two or more videos: "Add video" puts the new one at the end of the timeline. Export gives one MP4.
- Output 9:16 or 16:9, with black bars if the shape is different. Starts with the shape of the first video. Export MP4.
- AI finds unnecessary pauses (keeps useful ones, e.g. before a punchline).
  Suggestions only: I accept or reject each one.
- Guests can use the demo and export without login. Google sign-in saves projects.
- Video files stay on the user's device.

## Not in version 1
Docs pages, templates, motion presets, photos, beat sync, split-screen compare, dragging clips to change their order,
cropping the picture to fill the shape (add later).

## Rules
- No video editor SDK or prebuilt editing engine.
- Editing is non-destructive: the timeline is data, source files never change.
- AI API keys stay on the server, never in browser code.
- Target desktop Chrome. Made for shorts and reels: the finished video is about 1 minute.
  The original videos can be longer (a 5-minute export was tested and works). Longer videos come later.

## Stack
React, Vite, TypeScript, Tailwind. Zustand, Zod, Dexie, Vitest when needed.
IndexedDB (through Dexie) for saving in the browser. Express + MongoDB later (AI key, login).
Proposed, confirm with me first: canvas preview, Web Audio, WebCodecs + Mediabunny for export
(run a small export test early; FFmpeg.wasm is the backup).

## AI (no model training)
- Speech-to-text gives a timed transcript; an LLM suggests which pauses to cut, as JSON.
- Provider not chosen yet. Try Gemini first (check free limits and data terms).
- Test Hindi-English speech early.

## Build order
Setup, small export test, upload/preview, timeline editing, combine videos, export, AI pauses, captions/zoom/audio, login, testing and deploy.

## Project map (planned, update as folders are created)
- frontend/src/engine/    editing logic, no React
- frontend/src/features/  timeline, preview, AI chat
- frontend/src/render/    drawing and export
- frontend/src/storage/   saving projects
- backend/              AI and login
