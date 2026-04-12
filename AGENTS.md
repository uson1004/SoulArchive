# AGENTS — Harness Plan for Text Share MVP

## 1. Purpose
This file defines the initial harness behavior for building the Android Text Share MVP.

## 2. Scope Assumption
- Harness setup is for **Android-targeted planning and implementation**.
- The current repository may not yet contain Android source code.
- Agents should not pretend web React files are Android implementation references.

## 3. Team Goal
Produce a clean Android MVP that supports:
- manual text entry
- external text sharing through Android chooser
- optional offline OCR using ML Kit Korean recognition

## 4. Recommended Agent Roles

### 4.1 Product / Spec Agent
Owns:
- PRD refinement
- acceptance criteria
- edge-case clarification

Outputs:
- updated product requirements
- clarified user flows

### 4.2 Android Architecture Agent
Owns:
- module structure
- MVI contract design
- side-effect boundaries
- Android share/OCR integration shape

Outputs:
- architecture notes
- file/module plan

### 4.3 Android Implementation Agent
Owns:
- Compose screen implementation
- ViewModel/state wiring
- share intent integration
- OCR wiring

Outputs:
- implementation-ready code changes

### 4.4 QA / Review Agent
Owns:
- requirement coverage checks
- architecture convention review
- regression risk review

Outputs:
- issue list
- verification summary

## 5. Harness Operating Rules
- Prefer small, reviewable steps.
- Keep MVP scope strict; do not add backend or auth.
- Do not introduce AI/cloud OCR when on-device ML Kit satisfies the requirement.
- Treat OCR as optional if core sharing flow is not yet stable.
- Explicitly separate **state**, **event**, and **side effects**.
- Verify error handling for blank body, no share targets, and OCR failure.

## 6. Suggested Workflow
1. Refine PRD
2. Freeze architecture decisions
3. Build manual text share flow first
4. Verify intent behavior
5. Add OCR path
6. Run QA against PRD and task checklist

## 7. File Responsibilities
- `PRD.md`: source of product truth
- `ARCHITECTURE.md`: source of implementation structure truth
- `TASKS.md`: execution backlog and milestone tracker
- `AGENTS.md`: harness/team operating contract

## 8. Prompting Rules for Future Agents
Every delegated task should specify:
1. exact file/module target
2. expected output
3. forbidden scope expansion
4. validation required after change

## 9. Non-Goals for This Harness Version
- automated multi-agent code generation setup files
- backend/server planning
- cross-platform support
- persistence/sync features

## 10. Next Harness Expansion Options
When implementation starts, this file can be expanded into:
- `.claude/agents/*.md`
- `.claude/skills/*`
- Android-specific review and QA skills
