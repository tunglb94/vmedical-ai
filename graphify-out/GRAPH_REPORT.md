# Graph Report - youtube  (2026-11-30)

## Corpus Check
- 71 files · ~133,478 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .zip 1)

## Summary
- 572 nodes · 1227 edges · 24 communities (15 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c374b66d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- comfyui.ts
- Episode.tsx
- Root.tsx
- package.json
- subprocess
- History.tsx
- TikTokFull.tsx
- EfisheryC1.tsx
- yt.py
- build-history.ts
- numpy
- stretch-pauses.py
- VMed.tsx
- json
- render-chunks.ts
- proc.ts
- map-paths.py
- config.ts
- tts.ts
- tts-vieneu.py

## God Nodes (most connected - your core abstractions)
1. `SceneView()` - 31 edges
2. `useP()` - 29 edges
3. `VMed()` - 28 edges
4. `f()` - 28 edges
5. `Big()` - 22 edges
6. `Center()` - 20 edges
7. `asset()` - 20 edges
8. `remotion` - 20 edges
9. `TikTokFull()` - 19 edges
10. `Label()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `TrainWorld()` --calls--> `asset()`  [EXTRACTED]
  remotion/Case1.tsx → remotion/asset.ts
- `Explainer()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `River()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `img()` --calls--> `asset()`  [EXTRACTED]
  remotion/VMed.tsx → remotion/asset.ts
- `Case1Episode()` --calls--> `asset()`  [EXTRACTED]
  remotion/Case1.tsx → remotion/asset.ts

## Import Cycles
- None detected.

## Communities (24 total, 9 thin omitted)

### Community 0 - "comfyui.ts"
Cohesion: 0.16
Nodes (13): [prompt, out, prefix], jobs, buildWorkflow(), clampDimension(), FluxImage, FluxImageRequest, generateFluxImage(), HistoryImage (+5 more)

### Community 1 - "Episode.tsx"
Cohesion: 0.14
Nodes (51): Beat, Bg(), Big(), Book(), C, Center(), Chapter(), clamp (+43 more)

### Community 2 - "Root.tsx"
Cohesion: 0.05
Nodes (64): @react-three/fiber@^9.8.2, @remotion/three@^4.0.537, three@^0.171.0, @react-three/fiber, remotion, @remotion/three, three, BANNER (+56 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (29): dependencies, dotenv@^17.2.3, remotion@^4.0.537, @remotion/bundler@^4.0.537, @remotion/cli@^4.0.537, @remotion/media-utils@^4.0.545, @remotion/renderer@^4.0.537, devDependencies (+21 more)

### Community 5 - "History.tsx"
Cohesion: 0.12
Nodes (26): Chart(), clamp, DeskShot(), ease, Ev, gone(), History(), historyMetadata() (+18 more)

### Community 6 - "TikTokFull.tsx"
Cohesion: 0.08
Nodes (47): BigL, BIGS, BigText(), BOUNDS, Captions(), Chart(), CHARTS, clamp (+39 more)

### Community 7 - "EfisheryC1.tsx"
Cohesion: 0.07
Nodes (42): Beat, C, Caption(), Case1Episode(), case1Frames(), case1Metadata(), Case1Props, clamp (+34 more)

### Community 8 - "yt.py"
Cohesion: 0.16
Nodes (8): add_captions(), captions(), fetch(), load(), publish(), rows(), stats(), upload()

### Community 9 - "build-history.ts"
Cohesion: 0.11
Nodes (21): compile(), NAMES, norm(), SINGLE, W, beats, BOARD, cue() (+13 more)

### Community 11 - "numpy"
Cohesion: 0.36
Nodes (3): grade(), add(), load()

### Community 13 - "VMed.tsx"
Cohesion: 0.08
Nodes (46): asset(), ANIM, Bars(), Beat, C, Cite(), clamp, Compare() (+38 more)

### Community 17 - "render-chunks.ts"
Cohesion: 0.12
Nodes (14): aKey, audio, code, codeHash, [ep, compId, out], gap, heads, list (+6 more)

### Community 18 - "proc.ts"
Cohesion: 0.24
Nodes (9): beats, spec, audioDuration(), ffmpeg(), Probe, probe(), run(), RunResult (+1 more)

### Community 21 - "config.ts"
Cohesion: 0.18
Nodes (6): config, DATA_DIR, here, LOG_DIR, MEDIA_TEST_DIR, ROOT

### Community 22 - "tts.ts"
Cohesion: 0.25
Nodes (8): shots, LINES, requestOnce(), speak(), splitForTts(), SpokenClip, TTS_URL, VOICES

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `remotion` connect `Root.tsx` to `Episode.tsx`, `package.json`, `History.tsx`, `TikTokFull.tsx`, `EfisheryC1.tsx`, `VMed.tsx`?**
  _High betweenness centrality (0.228) - this node is a cross-community bridge._
- **Should `Episode.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14395527603074773 - nodes in this community are weakly interconnected._
- **Why does `dotenv` connect `package.json` to `config.ts`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `Root.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05277777777777778 - nodes in this community are weakly interconnected._
- **Why does `@remotion/bundler` connect `package.json` to `render-chunks.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08387096774193549 - nodes in this community are weakly interconnected._
- **Should `History.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12413793103448276 - nodes in this community are weakly interconnected._