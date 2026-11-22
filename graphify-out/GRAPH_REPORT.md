# Graph Report - youtube  (2026-11-22)

## Corpus Check
- 49 files · ~96,357 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .woff2 2, .example 1)

## Summary
- 324 nodes · 710 edges · 13 communities (12 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3a395bc2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- comfyui.ts
- Episode.tsx
- Root.tsx
- package.json
- bench-render.py
- compilerOptions
- render-chunks.ts
- EfisheryC1.tsx
- Crossing.tsx
- Explainer.tsx
- build-episode.ts
- config.ts
- tts.ts

## God Nodes (most connected - your core abstractions)
1. `SceneView()` - 31 edges
2. `f()` - 28 edges
3. `useP()` - 28 edges
4. `Big()` - 21 edges
5. `Center()` - 20 edges
6. `Label()` - 18 edges
7. `remotion` - 17 edges
8. `compilerOptions` - 13 edges
9. `Case1Episode()` - 12 edges
10. `generateFluxImage()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Explainer()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `River()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `speak()` --calls--> `audioDuration()`  [EXTRACTED]
  src/tts.ts → src/proc.ts
- `speak()` --calls--> `ffmpeg()`  [EXTRACTED]
  src/tts.ts → src/proc.ts
- `WatchmanSheet()` --calls--> `Watchman()`  [EXTRACTED]
  remotion/WatchmanSheet.tsx → remotion/Watchman.tsx

## Import Cycles
- None detected.

## Communities (13 total, 1 thin omitted)

### Community 0 - "comfyui.ts"
Cohesion: 0.16
Nodes (13): [prompt, out, prefix], jobs, buildWorkflow(), clampDimension(), FluxImage, FluxImageRequest, generateFluxImage(), HistoryImage (+5 more)

### Community 1 - "Episode.tsx"
Cohesion: 0.17
Nodes (48): Beat, Bg(), Big(), Book(), C, Center(), Chapter(), clamp (+40 more)

### Community 2 - "Root.tsx"
Cohesion: 0.08
Nodes (45): @react-three/fiber@^9.8.2, @remotion/three@^4.0.537, three@^0.171.0, @react-three/fiber, remotion, @remotion/three, three, BANNER (+37 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (29): dependencies, dotenv@^17.2.3, remotion@^4.0.537, @remotion/bundler@^4.0.537, @remotion/cli@^4.0.537, @remotion/media-utils@^4.0.545, @remotion/renderer@^4.0.537, devDependencies (+21 more)

### Community 5 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, esModuleInterop, jsx, lib, module, moduleResolution, noEmit, noUncheckedIndexedAccess (+6 more)

### Community 6 - "render-chunks.ts"
Cohesion: 0.13
Nodes (13): aKey, audio, code, codeHash, [ep, compId, out], gap, heads, list (+5 more)

### Community 7 - "EfisheryC1.tsx"
Cohesion: 0.12
Nodes (35): asset(), Beat, C, Caption(), Case1Episode(), case1Frames(), case1Metadata(), Case1Props (+27 more)

### Community 8 - "Crossing.tsx"
Cohesion: 0.38
Nodes (9): at(), Caption(), Crossing(), CROSSING, f(), Guard(), Hud(), pop() (+1 more)

### Community 9 - "Explainer.tsx"
Cohesion: 0.29
Nodes (12): Arrow(), Caption(), clamp, Cube(), Explainer(), EXPLAINER, Fish(), Label() (+4 more)

### Community 10 - "build-episode.ts"
Cohesion: 0.24
Nodes (9): beats, spec, audioDuration(), ffmpeg(), Probe, probe(), run(), RunResult (+1 more)

### Community 11 - "config.ts"
Cohesion: 0.18
Nodes (6): config, DATA_DIR, here, LOG_DIR, MEDIA_TEST_DIR, ROOT

### Community 12 - "tts.ts"
Cohesion: 0.25
Nodes (8): shots, LINES, requestOnce(), speak(), splitForTts(), SpokenClip, TTS_URL, VOICES

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `remotion` connect `Root.tsx` to `Episode.tsx`, `package.json`, `EfisheryC1.tsx`, `Crossing.tsx`, `Explainer.tsx`?**
  _High betweenness centrality (0.281) - this node is a cross-community bridge._
- **Should `Root.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07518796992481203 - nodes in this community are weakly interconnected._
- **Why does `dotenv` connect `package.json` to `config.ts`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08387096774193549 - nodes in this community are weakly interconnected._
- **Why does `@remotion/bundler` connect `package.json` to `render-chunks.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `bench-render.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07051282051282051 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._