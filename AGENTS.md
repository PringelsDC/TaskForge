# AGENTS.md

## Project: TaskForge

Local-first task automation engine. Tasks are JSON files with ordered steps executed sequentially.

## Entrypoints

- `cli.js` — CLI entrypoint. Run via `node cli.js <command> [args]`.
- `src/engine.js` — async execution loop (supports sync + async step handlers).
- `src/steps.js` — step handler registry. Add new step types here.
- `src/server.js` — Bun HTTP server for the web UI.
- `web/html.js` — embedded HTML bundle (auto-generated from `web/index.html`).

## Compilation

`bun build --compile ./cli.js --outfile dist/taskforge` produces a standalone `.exe` (~98 MB, includes Bun runtime). The compiled exe supports all CLI commands plus `web`.

The .exe is fully standalone — all example task files are embedded in the binary and auto-extracted to `examples/` on first run. Give a friend just the `.exe` and everything works (list, validate, run, web UI).

**Regenerate after changes:**
```
node build_embedded.js     # rebuild examples/embedded.js
bun build --compile ./cli.js --outfile dist/taskforge   # rebuild .exe
```

## Commands

```
node cli.js run <file>         Run a task file
node cli.js validate <file>    Validate a task file
node cli.js list [--dir <d>]   List task files
node cli.js web [--port <n>]   Start web UI server (default port 3000)
node cli.js --help
node cli.js --verbose / -v     Enable debug logging
```

## Web UI

`node cli.js web` starts a local HTTP server (`Bun.serve` on port 3000). Open http://localhost:3000 for the dashboard — browse tasks, view steps, run them, see results.

### API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List all task files |
| GET | `/api/tasks/:name` | Get task details and steps |
| GET | `/api/tasks/:name/content` | Get raw task JSON |
| POST | `/api/tasks/:name/run` | Execute a task, returns results |
| GET | `/` | Serve the web UI HTML |

## Architecture

`cli.js` → `validator.js` (JSON schema check) → `engine.js` (step loop) → `resolver.js` (resolve `{{ steps.N.output }}` and `{{ var.name }}` refs) → `expr.js` (evaluate `if` conditions) → `steps.js` (handler dispatch)

Each step's payload is template-resolved before execution. References use `{{ steps.<index>.output }}` (previous step outputs) or `{{ var.<name> }}` (named variables).

Steps support an optional `if` field — a boolean expression evaluated after template resolution. If false, the step is skipped. Operators: `==`, `!=`, `>`, `<`, `>=`, `<=`, `&&`, `||`, `!`. String values must be single-quoted.

Variables are set via `set_variable` steps with `{ name, value }` and persist for the task duration.

## Step types

| Type | Payload | Description |
|------|---------|-------------|
| `print` | `{message}` | Print to stdout |
| `read_file` | `{path}` | Read file contents |
| `write_file` | `{path, content}` | Write string to file |
| `delay` | `{seconds}` | Sleep N seconds |
| `transform_text` | `{input, operation, ...}` | Operations: uppercase, lowercase, trim, reverse, replace, concat, substring |
| `shell` | `{command, cwd?}` | Run a shell command, returns stdout |
| `set_variable` | `{name, value}` | Set a task-scoped variable, value is template-resolved |

## Adding a step type

1. Add handler function in `src/steps.js`
2. Register it in `REGISTRY` with `{ handler, sync: true/false }`
3. Validator auto-picks it up (no changes needed)

## Error handling

- Execution stops on first step failure
- `ValidationError` is thrown for malformed task files
- Exit codes: 0 success, 1 error, 130 SIGINT

## Conventions

- Zero npm dependencies — only Node.js built-ins (`fs`, `path`)
- CommonJS (`require` / `module.exports`)
- Task files are JSON with `.json` extension
- No testing framework installed — `node cli.js run examples/*.json` is the smoke test
- `web/html.js` is generated from `web/index.html` — edit the HTML then run `node embed_html.js` to regenerate (or just use Bun to read it at dev time)
