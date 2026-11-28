# Three.js and diagram scenes — development proposal

Date: 2026-11-28 · Status: design/backlog; existing code has not been changed.

[Turkish version](THREEJS-VE-DIYAGRAM-SAHNELERI.md)

Inspiration: Three.js and visual flowcharts in code-driven video production. This project already has a prompt → project.json → React/Remotion composition workflow. According to its README, prompt parsing is deterministic; an LLM or TTS is not included. Expand composition options rather than building another engine.

## P0: Measure the baseline

Inspect [src/story-video.tsx](../src/story-video.tsx), [src/types.ts](../src/types.ts), [src/root.tsx](../src/root.tsx), and package.json. Run existing sample renders and tests, recording duration/FPS/output size. Verify Remotion and plugin version compatibility and licensing terms before implementation.

## P1: Backward-compatible scenes

- Proposal: add an optional renderer/type to existing scene fields: text (default), diagram, three. Existing project.json files should produce the same results.
- diagram: simple SVG/React flowchart boxes and arrows, with an entrance frame for each node; keep the [Flowboard Studio](https://github.com/Mert-Oezdemir/flowboard-studio) export adapter separate.
- three: small parametric scene templates (geometry, camera, color, rotation), using trusted local assets. Evaluate the need for React Three Fiber / a suitable Remotion integration with a prototype; verify versions before adding packages. Derive animation from Remotion frame and FPS values, not browser wall-clock time.
- Provide an explicit error or defined 2D fallback if model loading or WebGL fails. Do not capture frames before preloading and shader preparation are complete.
- The agent generates validated data only; no arbitrary JavaScript, shell commands, or external URLs executed from user text. Do not add automatic API calls outside the existing local prompt-to-scene path.

## P2: Content packages

One topic → short introduction → explanatory scenes → single-sentence post + video + optional still image. Preserve 9:16 and 16:9 compositions; consider 1:1 or 4:5 as optional new presets. Include source and license notes, Turkish readability, and mobile safe areas. Start integration with [Video Edit Workbench](https://github.com/Mert-Oezdemir/video-edit-workbench) through a file-based MP4 handoff; do not merge timelines prematurely.

## Acceptance criteria

- [ ] Existing examples and npm run check pass.
- [ ] Render three-second 3D and diagram scenes in both existing formats; verify duration/FPS/dimensions with ffprobe.
- [ ] Selected frames remain within the defined tolerance when rendered repeatedly; report asset errors.
- [ ] Document a fallback/error if no GPU is available; new dependencies are optional and paid services are not required.
- [ ] No claim of publish-ready output or viral success; a human reviews the preview.

Priority: one diagram and one parametric 3D example, then expand if necessary.
