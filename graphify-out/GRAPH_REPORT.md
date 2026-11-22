# Graph Report - youtube  (2026-11-22)

## Corpus Check
- 52 files · ~99,357 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .woff2 2, .example 1)

## Summary
- 333 nodes · 726 edges · 9 communities (8 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6a0a1d17`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- comfyui.ts
- Episode.tsx
- Root.tsx
- package.json
- bench-render.py
- compilerOptions
- EfisheryC1.tsx
- Crossing.tsx
- Explainer.tsx

## God Nodes (most connected - your core abstractions)
1. `SceneView()` - 31 edges
2. `f()` - 28 edges
3. `useP()` - 28 edges
4. `Big()` - 21 edges
5. `Center()` - 20 edges
6. `Label()` - 18 edges
7. `remotion` - 17 edges
8. `compilerOptions` - 13 edges
9. `Case1Episode()` - 10 edges
10. `generateFluxImage()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Explainer()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `River()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `TrainWorld()` --calls--> `asset()`  [EXTRACTED]
  remotion/Case1.tsx → remotion/asset.ts
- `case1Metadata()` --calls--> `asset()`  [EXTRACTED]
  remotion/Case1.tsx → remotion/asset.ts
- `Overlay()` --calls--> `A()`  [EXTRACTED]
  remotion/Case1.tsx → remotion/EfisheryC1.tsx

## Import Cycles
- None detected.

## Communities (9 total, 1 thin omitted)

### Community 0 - "comfyui.ts"
Cohesion: 0.06
Nodes (36): beats, spec, shots, LINES, [prompt, out, prefix], jobs, buildWorkflow(), clampDimension() (+28 more)

### Community 1 - "Episode.tsx"
Cohesion: 0.17
Nodes (48): Beat, Bg(), Big(), Book(), C, Center(), Chapter(), clamp (+40 more)

### Community 2 - "Root.tsx"
Cohesion: 0.08
Nodes (42): @react-three/fiber@^9.8.2, @remotion/three@^4.0.537, three@^0.171.0, @react-three/fiber, remotion, @remotion/three, three, BANNER (+34 more)

### Community 3 - "package.json"
Cohesion: 0.05
Nodes (42): dependencies, dotenv@^17.2.3, remotion@^4.0.537, @remotion/bundler@^4.0.537, @remotion/cli@^4.0.537, @remotion/media-utils@^4.0.545, @remotion/renderer@^4.0.537, devDependencies (+34 more)

### Community 5 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, esModuleInterop, jsx, lib, module, moduleResolution, noEmit, noUncheckedIndexedAccess (+6 more)

### Community 7 - "EfisheryC1.tsx"
Cohesion: 0.09
Nodes (42): asset(), Beat, C, Caption(), Case1Episode(), case1Frames(), case1Metadata(), Case1Props (+34 more)

### Community 8 - "Crossing.tsx"
Cohesion: 0.38
Nodes (9): at(), Caption(), Crossing(), CROSSING, f(), Guard(), Hud(), pop() (+1 more)

### Community 9 - "Explainer.tsx"
Cohesion: 0.29
Nodes (12): Arrow(), Caption(), clamp, Cube(), Explainer(), EXPLAINER, Fish(), Label() (+4 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `remotion` connect `Root.tsx` to `Episode.tsx`, `package.json`, `EfisheryC1.tsx`, `Crossing.tsx`, `Explainer.tsx`?**
  _High betweenness centrality (0.269) - this node is a cross-community bridge._
- **Should `comfyui.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0649895178197065 - nodes in this community are weakly interconnected._
- **Why does `dotenv` connect `package.json` to `comfyui.ts`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Should `Root.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08295625942684766 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05314009661835749 - nodes in this community are weakly interconnected._
- **Should `bench-render.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06161616161616162 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._