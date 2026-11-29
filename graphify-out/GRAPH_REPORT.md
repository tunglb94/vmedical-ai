# Graph Report - youtube  (2026-11-29)

## Corpus Check
- 65 files · ~107,025 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .example 1)

## Summary
- 507 nodes · 1086 edges · 16 communities (10 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d562b48f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- comfyui.ts
- Episode.tsx
- Root.tsx
- package.json
- sys
- History.tsx
- TikTokFull.tsx
- EfisheryC1.tsx
- yt.py
- build-history.ts
- os
- numpy
- map-paths.py

## God Nodes (most connected - your core abstractions)
1. `SceneView()` - 31 edges
2. `useP()` - 29 edges
3. `f()` - 28 edges
4. `Big()` - 22 edges
5. `Center()` - 20 edges
6. `remotion` - 19 edges
7. `TikTokFull()` - 19 edges
8. `Label()` - 18 edges
9. `EfisheryC1()` - 13 edges
10. `MapShot()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Explainer()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `River()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `case1Metadata()` --calls--> `asset()`  [EXTRACTED]
  remotion/Case1.tsx → remotion/asset.ts
- `EfisheryWorld()` --calls--> `asset()`  [EXTRACTED]
  remotion/Case1.tsx → remotion/asset.ts
- `TrainWorld()` --calls--> `asset()`  [EXTRACTED]
  remotion/Case1.tsx → remotion/asset.ts

## Import Cycles
- None detected.

## Communities (16 total, 6 thin omitted)

### Community 0 - "comfyui.ts"
Cohesion: 0.06
Nodes (36): beats, spec, shots, LINES, [prompt, out, prefix], jobs, buildWorkflow(), clampDimension() (+28 more)

### Community 1 - "Episode.tsx"
Cohesion: 0.14
Nodes (51): Beat, Bg(), Big(), Book(), C, Center(), Chapter(), clamp (+43 more)

### Community 2 - "Root.tsx"
Cohesion: 0.05
Nodes (63): @react-three/fiber@^9.8.2, @remotion/three@^4.0.537, three@^0.171.0, @react-three/fiber, remotion, @remotion/three, three, BANNER (+55 more)

### Community 3 - "package.json"
Cohesion: 0.05
Nodes (42): dependencies, dotenv@^17.2.3, remotion@^4.0.537, @remotion/bundler@^4.0.537, @remotion/cli@^4.0.537, @remotion/media-utils@^4.0.545, @remotion/renderer@^4.0.537, devDependencies (+34 more)

### Community 5 - "History.tsx"
Cohesion: 0.12
Nodes (28): asset(), TrainWorld(), Chart(), clamp, DeskShot(), ease, Ev, gone() (+20 more)

### Community 6 - "TikTokFull.tsx"
Cohesion: 0.08
Nodes (47): BigL, BIGS, BigText(), BOUNDS, Captions(), Chart(), CHARTS, clamp (+39 more)

### Community 7 - "EfisheryC1.tsx"
Cohesion: 0.07
Nodes (41): Beat, C, Caption(), Case1Episode(), case1Frames(), case1Metadata(), Case1Props, clamp (+33 more)

### Community 8 - "yt.py"
Cohesion: 0.15
Nodes (9): add_captions(), captions(), fetch(), load(), parse_upload_txt(), publish(), rows(), stats() (+1 more)

### Community 9 - "build-history.ts"
Cohesion: 0.11
Nodes (21): compile(), NAMES, norm(), SINGLE, W, beats, BOARD, cue() (+13 more)

### Community 11 - "numpy"
Cohesion: 0.27
Nodes (3): grade(), add(), load()

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `remotion` connect `Root.tsx` to `Episode.tsx`, `package.json`, `History.tsx`, `TikTokFull.tsx`, `EfisheryC1.tsx`?**
  _High betweenness centrality (0.247) - this node is a cross-community bridge._
- **Should `comfyui.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0649895178197065 - nodes in this community are weakly interconnected._
- **Why does `dotenv` connect `package.json` to `comfyui.ts`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `Episode.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14395527603074773 - nodes in this community are weakly interconnected._
- **Should `Root.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05379746835443038 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05314009661835749 - nodes in this community are weakly interconnected._
- **Should `sys` be split into smaller, more focused modules?**
  _Cohesion score 0.09425287356321839 - nodes in this community are weakly interconnected._