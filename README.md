# TaskForge

Local-first task automation engine. Tasks are plain JSON files with ordered steps executed sequentially.

No runtime dependencies — just Node.js or a single compiled `.exe`.

## Quick start

```bash
# Run with Node.js
node cli.js run examples/hello.json

# Or use the compiled .exe (standalone, no Node.js needed)
dist/taskforge.exe run hello

# Start the web dashboard
dist/taskforge.exe web
# Open http://localhost:3000
```

## Example task

```json
{
  "id": "demo",
  "name": "Demo",
  "steps": [
    { "type": "print", "payload": { "message": "Hello!" } },
    { "type": "delay", "payload": { "seconds": 1 } },
    { "type": "print", "payload": { "message": "Done." } }
  ]
}
```

## Commands

| Command | Description |
|---------|-------------|
| `taskforge list` | List available task files |
| `taskforge run <file>` | Run a task file |
| `taskforge validate <file>` | Validate a task file |
| `taskforge web` | Start web UI dashboard (port 3000) |
| `taskforge --verbose / -v` | Enable debug logging |
| `taskforge --help` | Show help |

Task names can omit the `.json` extension and the `examples/` prefix. All of these work: `run hello`, `run hello.json`, `run examples/hello.json`.

## Step types

| Type | Payload | Description |
|------|---------|-------------|
| `print` | `{message}` | Print text to stdout |
| `read_file` | `{path}` | Read file contents into step output |
| `write_file` | `{path, content}` | Write string to file |
| `delay` | `{seconds}` | Pause execution for N seconds |
| `transform_text` | `{input, operation, ...}` | Text transformations: `uppercase`, `lowercase`, `trim`, `reverse`, `replace`, `concat`, `substring` |
| `shell` | `{command, cwd?}` | Run a shell command, returns stdout |

## Chaining steps

Steps can reference previous step outputs using `{{ steps.<index>.output }}` in any payload field. The reference is resolved before the step executes.

```json
{
  "steps": [
    { "type": "read_file", "payload": { "path": "input.txt" } },
    { "type": "transform_text", "payload": {
        "input": "{{ steps.0.output }}",
        "operation": "uppercase"
    }},
    { "type": "write_file", "payload": {
        "path": "output.txt",
        "content": "{{ steps.1.output }}"
    }}
  ]
}
```

## Web UI

The web dashboard provides a browser interface for browsing, inspecting, and running tasks.

```
taskforge web
# http://localhost:3000
```

### API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List all task files |
| GET | `/api/tasks/:name` | Get task steps and metadata |
| GET | `/api/tasks/:name/content` | Get raw task JSON |
| POST | `/api/tasks/:name/run` | Execute a task, returns results |
| GET | `/` | Serve the web UI |

## Building from source

### Prerequisites

- [Node.js](https://nodejs.org) 18+ (for development / running source)
- [Bun](https://bun.dev) 1.x (for compiling the standalone .exe)

### Setup

```bash
git clone <repo-url>
cd taskforge
```

No `npm install` needed — zero dependencies.

### Compile standalone .exe

```bash
# 1. Regenerate embedded examples (if examples/ changed)
node build_embedded.js

# 2. Compile with Bun
bun build --compile ./cli.js --outfile dist/taskforge
```

Output: `dist/taskforge.exe` (~98 MB, includes Bun runtime). Fully standalone — give a friend just the `.exe` and all example tasks are embedded inside.

### Regenerate web UI embed

```bash
# Edit web/index.html for UI changes, then:
node build_embedded.js  # only if rebuild_embedded.js needs updating
```

The web UI is embedded in the binary at compile time via `web/html.js`.

## Adding a new step type

1. Add a handler function in `src/steps.js`
2. Register it in `REGISTRY` with `{ handler, sync: true/false }`
3. The validator auto-discovers it — no other changes needed

```javascript
function handleMyStep(payload, context) {
  // payload contains the step's payload (with refs already resolved)
  return "result output";
}

const REGISTRY = {
  // ...
  my_step: { handler: handleMyStep, sync: true },
};
```

## Project structure

```
cli.js                    CLI entry point
src/
  engine.js               Step execution loop
  steps.js                Step handler registry
  validator.js            JSON schema validation
  resolver.js             {{ steps.N.output }} reference resolution
  logger.js               Structured logger
  server.js               Web server (Bun.serve)
  embedded.js             Example file resolver (disk + embedded)
  models.js               Task/step factory helpers
web/
  index.html              Web UI source
  html.js                 Embedded HTML bundle (auto-generated)
examples/
  embedded.js             Embedded example files (auto-generated)
  hello.json              Hello World demo
  delay.json              Delay demo
  pipeline.json           Read → transform → write pipeline
  transform_demo.json     All text transform operations
  analyze.json            Source code analyzer
  intelligence.json       Full 12-step project intelligence report
AGENTS.md                 Agent instructions for OpenCode
```

## Showcase

Run `taskforge run intelligence` for the showcase task — a 12-step pipeline that counts files, lines, comment density, largest files, and git status, then assembles everything into a formatted report using template chaining.
