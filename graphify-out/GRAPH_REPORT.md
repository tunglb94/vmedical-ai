# Graph Report - youtube  (2026-11-22)

## Corpus Check
- 35 files · ~71,419 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .woff2 1)

## Summary
- 252 nodes · 553 edges · 8 communities (7 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `79a11ab2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- comfyui.ts
- Episode.tsx
- Root.tsx
- package.json
- bench-render.py
- compilerOptions
- Explainer.tsx
- Crossing.tsx

## God Nodes (most connected - your core abstractions)
1. `SceneView()` - 31 edges
2. `f()` - 28 edges
3. `useP()` - 28 edges
4. `Big()` - 21 edges
5. `Center()` - 20 edges
6. `Label()` - 18 edges
7. `remotion` - 13 edges
8. `compilerOptions` - 13 edges
9. `generateFluxImage()` - 10 edges
10. `Crossing()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `DemoBorder()` --calls--> `ParallaxShot()`  [EXTRACTED]
  remotion/DemoBorder.tsx → remotion/ParallaxShot.tsx
- `speak()` --calls--> `ffmpeg()`  [EXTRACTED]
  src/tts.ts → src/proc.ts
- `speak()` --calls--> `audioDuration()`  [EXTRACTED]
  src/tts.ts → src/proc.ts

## Import Cycles
- None detected.

## Communities (8 total, 1 thin omitted)

### Community 0 - "comfyui.ts"
Cohesion: 0.06
Nodes (36): beats, spec, shots, LINES, [prompt, out, prefix], jobs, buildWorkflow(), clampDimension() (+28 more)

### Community 1 - "Episode.tsx"
Cohesion: 0.17
Nodes (48): Beat, Bg(), Big(), Book(), C, Center(), Chapter(), clamp (+40 more)

### Community 2 - "Root.tsx"
Cohesion: 0.09
Nodes (38): @react-three/fiber@^9.8.2, three@^0.171.0, @react-three/fiber, remotion, three, BANNER, PaperTigersBanner(), SAFE (+30 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (29): dependencies, dotenv@^17.2.3, remotion@^4.0.537, @remotion/bundler@^4.0.537, @remotion/cli@^4.0.537, @remotion/renderer@^4.0.537, @remotion/three@^4.0.537, devDependencies (+21 more)

### Community 5 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, esModuleInterop, jsx, lib, module, moduleResolution, noEmit, noUncheckedIndexedAccess (+6 more)

### Community 6 - "Explainer.tsx"
Cohesion: 0.29
Nodes (12): Arrow(), Caption(), clamp, Cube(), Explainer(), EXPLAINER, Fish(), Label() (+4 more)

### Community 8 - "Crossing.tsx"
Cohesion: 0.38
Nodes (9): at(), Caption(), Crossing(), CROSSING, f(), Guard(), Hud(), pop() (+1 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `remotion` connect `Root.tsx` to `Crossing.tsx`, `Episode.tsx`, `package.json`, `Explainer.tsx`?**
  _High betweenness centrality (0.288) - this node is a cross-community bridge._
- **Should `comfyui.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0649895178197065 - nodes in this community are weakly interconnected._
- **Why does `dotenv` connect `package.json` to `comfyui.ts`?**
  _High betweenness centrality (0.261) - this node is a cross-community bridge._
- **Should `Root.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08776595744680851 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08387096774193549 - nodes in this community are weakly interconnected._
- **Should `bench-render.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08387096774193549 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._