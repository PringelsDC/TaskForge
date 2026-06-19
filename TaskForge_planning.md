# Project: TaskForge

## IMPORTANT ROLE INSTRUCTION (READ FIRST)

You are an autonomous senior software engineer.

You MUST NOT start coding immediately.

Your first job is to:
1. Understand the problem space
2. Break the system into components
3. Design a clean architecture
4. Define data structures
5. Define execution flow
6. Identify edge cases
7. Only AFTER that: propose an implementation plan

Only proceed to implementation after the plan is clearly written.

---

## Overview

TaskForge is a local-first task automation engine.

It lets users define small workflows (“tasks”) composed of ordered steps.  
Each step performs a simple operation. The system executes tasks step-by-step in a deterministic way.

Think: a minimal, hackable automation runtime like a tiny Zapier or Airflow-lite.

---

## Core Concept

A Task = ordered list of Steps.

Each Step has:
- a `type`
- a `payload`

The engine executes steps sequentially.

Example flow:
- print message
- read file
- transform data
- write output
- delay execution

---

## Required Agent Workflow

Before writing any code, you MUST produce:

### 1. System Design
- Core modules
- Responsibilities per module
- Execution flow diagram (text-based is fine)

### 2. Data Model
- Task structure
- Step schema
- Log format

### 3. Execution Engine Design
- How steps are executed
- Error handling strategy
- State management

### 4. CLI Design (if applicable)
- Commands
- Inputs/outputs
- UX flow

### 5. Edge Cases
- Invalid steps
- Runtime failures
- Missing files
- Corrupt task definitions

### 6. Implementation Plan
- Step-by-step build order
- Milestones (MVP → v1 → v2)

ONLY AFTER ALL OF THIS → start coding.

---

## Supported Step Types (MVP)

- `print`
- `read_file`
- `write_file`
- `delay`
- `transform_text`

You may propose additional step types in the design phase.

---

## Execution Rules

- Steps must run strictly in order
- If a step fails:
  - log error
  - stop execution for that task
- No hidden state or magic execution flow
- Everything must be traceable in logs

---

## Suggested Tech Stack (can be changed after planning)

- Python OR Node.js
- JSON-based storage
- CLI-first (optional web UI later)

---

## Folder Structure (PROPOSE AFTER PLANNING)

Do NOT assume structure upfront.  
You must design the folder structure during the planning phase.

---

## Success Criteria

A correct implementation must:

- Execute tasks reliably
- Be easy to extend with new step types
- Have clean separation of concerns
- Be understandable without documentation

---

## Reminder

You are not just coding.

You are designing a system first.