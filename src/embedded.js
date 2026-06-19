const fs = require("fs");
const path = require("path");
const embedded = require("../examples/embedded");

// Files that should NOT be auto-extracted (runtime artifacts)
const SKIP = new Set(["embedded.js"]);

// Extract all embedded examples to disk (only if not already present).
// Returns count of files extracted.
function extractExamples(examplesDir) {
  const dir = path.resolve(examplesDir);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  let count = 0;
  for (const [file, content] of Object.entries(embedded)) {
    if (SKIP.has(file)) continue;
    const dest = path.join(dir, file);
    if (!fs.existsSync(dest)) {
      fs.writeFileSync(dest, content, "utf-8");
      count++;
    }
  }
  return count;
}

// Get example file content, checking disk first then embedded.
function getExampleContent(examplesDir, name) {
  const dir = path.resolve(examplesDir);
  const nameClean = name.replace(/\.json$/i, "");

  // Try disk
  const diskPath = path.join(dir, nameClean + ".json");
  if (fs.existsSync(diskPath)) {
    return fs.readFileSync(diskPath, "utf-8");
  }

  // Try embedded
  const embeddedKey = nameClean + ".json";
  for (const [key, content] of Object.entries(embedded)) {
    if (key.toLowerCase() === embeddedKey.toLowerCase() ||
        key.replace(/\.json$/i, "").toLowerCase() === nameClean.toLowerCase()) {
      // If found in embedded but not on disk, extract it
      const dest = path.join(dir, key);
      if (!fs.existsSync(dest)) {
        fs.writeFileSync(dest, content, "utf-8");
      }
      return content;
    }
  }

  return null;
}

// List all available example file names (merged from disk + embedded).
function listExampleNames(examplesDir) {
  const dir = path.resolve(examplesDir);
  const names = new Set();

  // From disk
  extractExamples(examplesDir); // ensure embedded are on disk too
  try {
    fs.readdirSync(dir).filter(f => f.endsWith(".json")).forEach(f => {
      names.add(f.replace(/\.json$/, ""));
    });
  } catch {}

  return [...names].sort();
}

// Describe a task by name (returns {name, title, description, steps} or null)
function describeExample(examplesDir, name) {
  const content = getExampleContent(examplesDir, name);
  if (!content) return null;
  try {
    const data = JSON.parse(content);
    return {
      name,
      title: data.name || name,
      description: data.description || null,
      steps: (data.steps || []).length,
    };
  } catch {
    return { name, title: name, description: null, steps: 0 };
  }
}

module.exports = { extractExamples, getExampleContent, listExampleNames, describeExample };
