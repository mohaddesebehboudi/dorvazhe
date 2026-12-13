# Architecture and dependency boundaries

## Current application shape

The application is a static Persian-language PWA. The HTML document is the shell, the main application runtime is in `js/app.js`, standalone learning games live under `games/`, audio assets live under `audio/`, and the optional Cloudflare Worker/database code lives under `database/`.

The first safe boundary has been established: the 744 KB application script was extracted from the HTML document without rewriting its runtime logic. The HTML shell loads the runtime in its original document position. A second boundary now isolates three pure data utilities (`mergeBooleanMap`, `mergeMistakeMaps`, and `isValidBackup`) in `js/utils.js`; the application consumes them through the frozen `window.DPUtils` API. This utility module has no DOM, storage, or island dependencies.

## Responsibility map

- `index.html`: document structure, screens, controls, and style declarations. It should not accumulate application logic.
- `js/utils.js`: pure data helpers exposed through the small `window.DPUtils` namespace. Keep this module free of DOM, browser storage, and application-state access.
- `js/storage.js`: browser persistence adapter exposed through `window.DPStorage`. It owns low-level JSON read/write/removal and error handling; it does not know the application data schema or mutate island state.
- `js/island-controller.js`: injected island navigation, unlock policy, and renderer dispatch via `window.DPIslands`; no direct dependency on application data or DOM globals.
- `js/spelling-controller.js`: complete spelling-island controller via `window.DPSpelling`; owns stage ordering/unlock policy, audio playback, stage/game rendering, answer validation, attempt and solved state, completion/pearl updates, review-mistake routing, and all spelling-screen event bindings. Shared application services and side effects are injected through `create()`.
- `js/knowledge-controller.js`: knowledge-island progression controller via `window.DPKnowledge`; owns stage-list rendering and unlock policy, active-stage/review state, exercise lifecycle, score and attempt accounting, completion/pearl updates, timer cleanup, external-game message validation, and next/retry/back navigation. Exercise-specific renderers and the large question/art datasets remain injected/host-owned to avoid coupling the controller to content definitions.
- `js/combination-controller.js`: combination-island controller via `window.DPCombination`; owns stage-list rendering/unlock policy, active/review/answer state, option shuffling, standard selection exercises, picture and balloon exercises, drag-to-target matching, scoring/attempt tracking, completion/pearl effects, and next/retry/back navigation. The stage and question datasets plus shared progress/audio/review services are injected by the application composition root.
- `js/word-building-controller.js`: word-building island controller via `window.DPWordBuilding`; owns tile/slot interaction, drag-and-drop, answer normalization and validation, stage progression, review routing, scoring, mistake recording, completion and rewards. Word datasets and shared services are injected.
- `js/sentence-building-controller.js`: sentence-building island controller via `window.DPSentenceBuilding`; owns sentence token shuffling, slot placement, drag-and-drop, accepted-answer validation, stage progression, review routing, scoring, mistake recording, completion and rewards. Sentence content and accepted alternative answers remain encapsulated with this controller.
- `js/review-service.js`: mistake indexing, review-tab/list rendering, random-review queue lifecycle, and routing through injected callbacks via `window.DPReview`. Exercise-specific startup remains injected from the host.
- `js/audio-service.js`: Web Audio synthesis, sound preference persistence, shared effects, and ambient lifecycle through `window.DPAudio`. DOM controls and the embedded knowledge sound-game bridge remain in `app.js`.
- `js/progress-repository.js`: progress repository factory exposed through `window.DPProgress`. The app creates one repository for the primary progress key and uses it to load, save, and remove that record. It also owns shared operations for recording attempts, correct/incorrect answers and streaks, marking failed exercises, recording/resolving review mistakes, and awarding stage pearls. It delegates serialization and browser storage to `DPStorage`; it does not own schema normalization or island-specific completion flows.
- `js/app.js`: application composition root and remaining legacy runtime. It owns shared data/schema migration, exercise content/renderers, review integration, profile, backup/restore orchestration, and map interactions. Island progression state machines are extracted behind controller interfaces; the app injects DOM/content renderers and shared services.
- `games/knowledge/`: standalone knowledge mini-games. They should communicate with the host only through an explicitly documented launch/result contract; they must not reach into host implementation details.
- `audio/`: static audio assets. Playback orchestration belongs in a dedicated audio service when extracted.
- `database/`: optional server-side persistence/worker integration. Client-side islands must not depend directly on database implementation details.
- `sw.js`: PWA cache and offline request strategy.

## Dependency rules

1. Island-specific exercise logic must not directly mutate another island's private state.
2. Cross-island progress changes must go through shared progress/state operations, not direct writes scattered through island handlers.
3. Review queues must consume normalized mistake/progress records and must not own or rewrite island completion state.
4. UI rendering must not become the persistence layer. Reads/writes should be routed through the storage boundary as that boundary is extracted.
5. Audio consumers should call a stable audio interface; island code should not manipulate shared Web Audio nodes or timers.
6. Standalone games must not depend on lexical variables or private functions inside the host application.
7. Service Worker cache entries must be updated whenever a new runtime asset is introduced or its offline dependency graph changes.

## Known architecture debt (not claimed as complete)

- `js/app.js` remains a large legacy runtime with shared lexical state and tightly coupled island handlers.
- The low-level browser persistence adapter, primary progress repository, pure review queue operations, and island audio engine are isolated. Review screen orchestration and embedded sound-game UI remain in `app.js`.
- Other island handlers and application functions still read and mutate parts of the shared `data` object directly (including counters, completion maps, and some island-specific scores). The repository now centralizes persistence, global answer statistics/streaks, and selected cross-island mistake/failure/pearl operations; it is not yet the exclusive API for all progress mutations or island state transitions.
- Some application flows still coordinate through shared mutable state and direct DOM access.
- The teacher-mode flag is stored in browser local storage; it is a convenience gate, not server-enforced authentication.
- A full module split requires staged extraction with explicit interfaces and regression tests. Moving large groups of functions mechanically would risk breaking closures, event handlers, and shared state.

## Integration validation

The CI workflow runs syntax checks for every runtime module, unit tests for the island controllers and shared repositories/services, and integration-contract tests that verify:
- every local JavaScript script referenced by the HTML shell exists and is included in the Service Worker app-shell cache;
- dependency scripts load before the application composition root;
- the composition root instantiates each extracted controller/service API;
- the Service Worker uses a versioned cache key.

These checks validate static wiring and module contracts. They do not replace a real-browser end-to-end pass across touch, drag-and-drop, audio, offline installation/update, and the full student/teacher journeys. That browser acceptance pass remains a pre-release check.

## Safe extraction sequence

1. Establish the HTML/runtime boundary (this change).
2. Add automated syntax validation for the extracted runtime.
3. Extract pure data/normalization utilities first (partially complete: backup merge/validation helpers now live in `js/utils.js`).
4. Introduce a browser storage adapter (complete for the primary progress record: `js/storage.js` handles JSON read/write/removal; application schema normalization remains in `app.js`).
5. Introduce a progress repository API (complete for persistence, global answer statistics/streaks, and shared mistake/failure/pearl operations; covered by `tests/progress-repository.test.js`).
6. Move remaining progress mutations behind explicit repository operations incrementally; island handlers still own completion maps and some island-specific scores directly (in progress).
7. Extract review UI, queue lifecycle, and routing behind `DPReview` (complete); exercise-specific startup remains injected from the host.
8. Extract island audio synthesis and preference/lifecycle management behind `DPAudio` (complete); the embedded knowledge sound-game UI bridge remains in the host.
9. Extract island navigation/unlock controller behind `DPIslands` (navigation complete).
10. Extract the complete spelling-island controller behind `DPSpelling` (complete at the controller boundary).
11. Extract the knowledge-island progression controller behind `DPKnowledge`.
12. Extract the combination-island controller behind `DPCombination` (stage progression, standard/picture/balloon/connection exercise state, scoring, completion, review routing, and navigation; content datasets remain host-owned).
13. Continue extracting remaining island state machines and exercise-specific rendering behind injected interfaces.
14. Add browser-level end-to-end coverage before removing legacy compatibility paths.

Each extraction should be a separate reviewable change with tests. Do not mark the architecture modular until the remaining shared-state and direct-DOM dependencies have been removed or explicitly justified.
