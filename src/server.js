const fs = require("fs");
const path = require("path");
const { executeTaskFile } = require("./engine");
const { validateTaskFile } = require("./validator");
const { Logger } = require("./logger");
const HTML = require("../web/html");
const { extractExamples } = require("./embedded");

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function getExamplesDir() {
  return path.resolve("examples");
}

function listTaskFiles(examplesDir) {
  let files;
  try {
    files = fs.readdirSync(examplesDir).filter((f) => f.endsWith(".json")).sort();
  } catch {
    return [];
  }
  return files.map((f) => {
    const name = f.replace(/\.json$/, "");
    try {
      const raw = fs.readFileSync(path.join(examplesDir, f), "utf-8");
      const data = JSON.parse(raw);
      return {
        name,
        title: data.name || name,
        description: data.description || null,
        steps: (data.steps || []).length,
      };
    } catch {
      return { name, title: name, description: null, steps: 0 };
    }
  });
}

function findTaskFile(examplesDir, name) {
  const base = name.replace(/\.json$/i, "");
  const p = path.join(examplesDir, base + ".json");
  if (fs.existsSync(p)) return p;

  const files = fs.readdirSync(examplesDir).filter((f) => f.endsWith(".json"));
  const match = files.find((f) => f.toLowerCase() === base.toLowerCase() + ".json");
  if (match) return path.join(examplesDir, match);

  const fuzzy = files.find((f) => f.toLowerCase().includes(base.toLowerCase()));
  if (fuzzy) return path.join(examplesDir, fuzzy);

  return null;
}

function startServer(port = 3000) {
  extractExamples("examples");
  const examplesDir = getExamplesDir();

  Bun.serve({
    port,
    async fetch(req) {
      const url = new URL(req.url);

      try {
        // List tasks
        if (url.pathname === "/api/tasks" && req.method === "GET") {
          const tasks = listTaskFiles(examplesDir);
          return jsonResp({ tasks });
        }

        // Task content (raw JSON)
        const contentMatch = url.pathname.match(
          /^\/api\/tasks\/(.+)\/content$/
        );
        if (contentMatch && req.method === "GET") {
          const file = findTaskFile(examplesDir, decodeURIComponent(contentMatch[1]));
          if (!file) return jsonResp({ error: "Task not found" }, 404);
          const raw = fs.readFileSync(file, "utf-8");
          return jsonResp(JSON.parse(raw));
        }

        // Run task
        const runMatch = url.pathname.match(
          /^\/api\/tasks\/(.+)\/run$/
        );
        if (runMatch && req.method === "POST") {
          const file = findTaskFile(examplesDir, decodeURIComponent(runMatch[1]));
          if (!file) return jsonResp({ error: "Task not found" }, 404);
          const log = new Logger(false);
          log._log = function () {}; // Suppress console output during API run
          const result = await executeTaskFile(file, log);
          return jsonResp(result);
        }

        // Get single task detail
        const taskMatch = url.pathname.match(
          /^\/api\/tasks\/(.+)$/
        );
        if (taskMatch && req.method === "GET") {
          const file = findTaskFile(examplesDir, decodeURIComponent(taskMatch[1]));
          if (!file) return jsonResp({ error: "Task not found" }, 404);
          const raw = fs.readFileSync(file, "utf-8");
          const data = JSON.parse(raw);
          const name = path.basename(file, ".json");
          return jsonResp({
            name,
            title: data.name || name,
            description: data.description || null,
            steps: data.steps || [],
          });
        }

        // Serve web UI
        return new Response(HTML, {
          headers: { "Content-Type": "text/html" },
        });
      } catch (err) {
        return jsonResp({ error: err.message }, 500);
      }
    },
  });

  console.log(`\n  ⚡ TaskForge Web UI\n  http://localhost:${port}\n`);
}

module.exports = { startServer };
