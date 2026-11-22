# Graph Report - youtube  (2026-11-22)

## Corpus Check
- 39 files · ~75,739 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .woff2 1)

## Summary
- 273 nodes · 598 edges · 9 communities (8 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d74267d`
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
- EfisheryC1.tsx
- Crossing.tsx

## God Nodes (most connected - your core abstractions)
1. `SceneView()` - 31 edges
2. `f()` - 28 edges
3. `useP()` - 28 edges
4. `Big()` - 21 edges
5. `Center()` - 20 edges
6. `Label()` - 18 edges
7. `remotion` - 14 edges
8. `compilerOptions` - 13 edges
9. `EfisheryC1()` - 10 edges
10. `generateFluxImage()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Explainer()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `River()` --indirect_call--> `A()`  [INFERRED]
  remotion/Explainer.tsx → remotion/EfisheryC1.tsx
- `DemoBorder()` --calls--> `ParallaxShot()`  [EXTRACTED]
  remotion/DemoBorder.tsx → remotion/ParallaxShot.tsx
- `Mascot()` --calls--> `PaperTiger()`  [EXTRACTED]
  remotion/EfisheryC1.tsx → remotion/PaperTiger.tsx
- `speak()` --calls--> `ffmpeg()`  [EXTRACTED]
  src/tts.ts → src/proc.ts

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
Cohesion: 0.10
Nodes (34): remotion, BANNER, PaperTigersBanner(), SAFE, DEMO_BORDER, DemoBorder(), Fog(), Title() (+26 more)

### Community 3 - "package.json"
Cohesion: 0.07
Nodes (35): dependencies, dotenv@^17.2.3, @react-three/fiber@^9.8.2, remotion@^4.0.537, @remotion/bundler@^4.0.537, @remotion/cli@^4.0.537, @remotion/media-utils@^4.0.545, @remotion/renderer@^4.0.537 (+27 more)

### Community 5 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, esModuleInterop, jsx, lib, module, moduleResolution, noEmit, noUncheckedIndexedAccess (+6 more)

### Community 6 - "Explainer.tsx"
Cohesion: 0.29
Nodes (12): Arrow(), Caption(), clamp, Cube(), Explainer(), EXPLAINER, Fish(), Label() (+4 more)

### Community 7 - "EfisheryC1.tsx"
Cohesion: 0.20
Nodes (17): A(), Bag(), Beat, C, Caption(), Chip(), clamp, efC1Metadata() (+9 more)

### Community 8 - "Crossing.tsx"
Cohesion: 0.38
Nodes (9): at(), Caption(), Crossing(), CROSSING, f(), Guard(), Hud(), pop() (+1 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `remotion` connect `Root.tsx` to `Episode.tsx`, `package.json`, `Explainer.tsx`, `EfisheryC1.tsx`, `Crossing.tsx`?**
  _High betweenness centrality (0.283) - this node is a cross-community bridge._
- **Should `comfyui.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0649895178197065 - nodes in this community are weakly interconnected._
- **Why does `dotenv` connect `package.json` to `comfyui.ts`?**
  _High betweenness centrality (0.254) - this node is a cross-community bridge._
- **Should `Root.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09619450317124736 - nodes in this community are weakly interconnected._
- **Why does `@remotion/media-utils` connect `package.json` to `EfisheryC1.tsx`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
- **Should `bench-render.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08387096774193549 - nodes in this community are weakly interconnected._