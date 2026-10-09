---
name: systematic-debugging
description: Systematic 4-phase debugging protocol customized for Project Arkom with distributed README.md dependency tracing across 3-layer Clean Architecture.
---

# Systematic Debugging Protocol with Distributed MD Tracing

A disciplined, evidence-based debugging protocol designed for Project Arkom. This skill eliminates guesswork, prevents premature fixes, and enforces architectural boundaries during defect resolution.

---

## Core Philosophy

1. No Speculation: Never apply code changes based on hunches without reproducing and tracing the actual root cause.
2. Distributed MD First: Always inspect the local folder README.md before diving into source code.
3. Clean Architecture Compliance: Never patch a bug by violating layer boundaries (e.g. calculating backend logic in front_end).
4. Evidence-Driven: Confirm bug state via reproduction or targeted log verification before modifying logic.
5. Reversible and Isolated Changes: Apply minimal, targeted fixes and verify with full build checks.

---

## The Distributed MD Tracing Technique

Project Arkom maintains a distributed encyclopedia structure where every folder contains a compact `README.md` defining:
- หน้าที่ (Responsibility): Defines the exact purpose and domain boundary of the folder.
- รับเข้า (Inputs): Lists imported files, upstream dependencies, and injected data.
- ใช้ที่ (Consumers): Lists where components/classes in this folder are consumed.
- สมาชิก (Members): Lists files or subfolders with brief role descriptions.

### Step-by-Step MD Dependency Tracing Workflow

When investigating a bug:

1. Locate Suspect Component:
   - Identify the symptom location (e.g. UI glitch in `src/front_end/gameplay/`, stat mismatch in `src/back_end/systems/combat/`, data issue in `src/data_base/`).

2. Read Folder README.md First:
   - Open and read the `README.md` in that folder before opening any `.ts` files.
   - Verify whether the observed defect falls within the folder's declared `หน้าที่`.
   - If the folder is violating its declared `หน้าที่`, the architecture boundary has leaked.

3. Backward Tracing (Trace to Source):
   - Check the `- รับเข้า:` section of the folder's `README.md`.
   - Identify what inputs, stores, or backend services feed into this component.
   - If bad data or undefined state is received, jump backwards to the provider's folder and read its `README.md`.
   - Repeat backward tracing until reaching the original state creator or database reader.

4. Forward Tracing (Impact Analysis):
   - Check the `- ใช้ที่:` section of the folder's `README.md`.
   - Identify all downstream consumers that depend on the component being modified.
   - Ensure proposed fixes will not break the contracts expected by these consumers.

5. Layer Boundary Verification:
   - Verify that data flows strictly according to Clean Architecture:
     `front_end -> back_end -> data_base -> types`
   - Rules to enforce during debugging:
     - `front_end` must NEVER calculate damage, cooldowns, XP curves, or persistent game state.
     - `back_end` must NEVER import Phaser, DOM, canvas, or audio assets.
     - `data_base` must only load, store, and provide typed raw data.
     - `types` is pure contract; no business logic.

---

## 4-Phase Debugging Process

### Phase 1: Problem Definition and Scope Isolation

1. Collect Concrete Symptoms:
   - What is the expected behavior?
   - What is the actual observed behavior?
   - Which scene, entity, system, or data table is involved?
2. Isolate Folder Scope:
   - Check the corresponding `README.md` in `src/`.
   - Verify dependencies and ownership using `รับเข้า` and `ใช้ที่`.

### Phase 2: Reproduction and Evidence Gathering

1. Minimal Reproduction:
   - Identify the exact user input, game state, or event sequence triggering the issue.
   - Check developer console or terminal output for stack traces, unhandled rejections, or Phaser warnings.
2. Formulate Testable Hypotheses:
   - State: "Hypothesis: Component X fails because Input Y contains null from Source Z."
   - Never proceed to fixing until the hypothesis can be verified by code inspection or targeted trace logging.

### Phase 3: Root Cause Investigation

1. Trace Execution Flow:
   - Follow the call chain across the layer boundary identified during MD tracing.
   - Inspect data transformations: DTO mapping, entity state mutation, event listener callbacks.
2. Check Common Arkom Gotchas:
   - Object creation inside Phaser update loop (Memory churn / GC spikes).
   - Event listener leaks (EventEmitter listeners added without removal on scene shutdown).
   - Duplicate state representation (desync between Backend GameState and Frontend Phaser Sprite).
   - Hardcoded strings instead of strongly typed IDs from `src/types/`.
   - Missing or outdated `README.md` documentation in the affected module.

### Phase 4: Targeted Fix and Verification

1. Implement Surgical Fix:
   - Modify only the root cause location.
   - Do not perform unrelated refactoring in the same edit.
2. Documentation Synchronisation:
   - If inputs, outputs, or member responsibilities changed, update the folder's `README.md` immediately.
3. Verification Suite:
   - Run compilation and type check:
     `npm run build`
   - Verify clean build with zero TypeScript and Vite errors.
   - Confirm runtime behavior in browser or reproduction scenario.

---

## Safety Checklist Before Concluding Debugging

- Zero TypeScript compilation errors (`npm run build` passes).
- Layer boundaries preserved (Clean Architecture intact).
- No memory leaks introduced (listeners cleaned up, object pooling respected).
- No emojis present in code, comments, or documentation.
- Folder `README.md` updated if interfaces, dependencies, or files changed.
