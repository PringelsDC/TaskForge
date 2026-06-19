module.exports = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>TaskForge</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--bg:#0f1117;--surface:#1a1b23;--surface2:#22232d;--border:#2a2b35;--text:#e1e2e6;--text2:#8b8d9a;--primary:#6c5ce7;--primary2:#5a4bd1;--success:#00b894;--error:#e17055;--accent:#74b9ff}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif;background:var(--bg);color:var(--text);height:100vh;display:flex;overflow:hidden}
.sidebar{width:280px;background:var(--surface);border-right:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0}
.sidebar-header{padding:18px 20px;border-bottom:1px solid var(--border)}
.sidebar-header h1{font-size:18px;font-weight:700}
.sidebar-header .sub{font-size:12px;color:var(--text2);margin-top:2px}
.sidebar-input{padding:12px;border-bottom:1px solid var(--border)}
.sidebar-input input{width:100%;padding:8px 12px;border-radius:6px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-size:13px;outline:none}
.sidebar-input input:focus{border-color:var(--primary)}
.task-list{flex:1;overflow-y:auto;padding:8px}
.task-item{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;cursor:pointer;transition:background .15s;margin-bottom:2px}
.task-item:hover{background:var(--surface2)}
.task-item.active{background:var(--primary);color:#fff}
.task-item .icon{width:28px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:14px;background:var(--surface2);flex-shrink:0}
.task-item.active .icon{background:rgba(255,255,255,.2)}
.task-item .info{min-width:0;flex:1}
.task-item .name{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.task-item .meta{font-size:11px;color:var(--text2);margin-top:1px}
.task-item.active .meta{color:rgba(255,255,255,.7)}
.main{flex:1;display:flex;flex-direction:column;min-width:0}
.header{display:flex;align-items:center;justify-content:space-between;padding:14px 28px;border-bottom:1px solid var(--border);background:var(--surface)}
.header h2{font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.header .badge{font-size:11px;padding:3px 10px;border-radius:10px;background:var(--primary);color:#fff;font-weight:600}
.content{flex:1;overflow-y:auto;padding:24px 28px}
.welcome{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;text-align:center;color:var(--text2)}
.welcome .logo{font-size:48px;margin-bottom:16px}
.welcome h2{font-size:24px;color:var(--text);margin-bottom:8px}
.welcome p{font-size:14px;max-width:400px;line-height:1.6}
.detail-section{margin-bottom:24px}
.detail-section h3{font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:var(--text2);margin-bottom:10px}
.detail-section .desc{font-size:14px;color:var(--text2);line-height:1.5;margin-bottom:16px}
.steps-list{display:flex;flex-direction:column;gap:6px}
.step-card{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:8px;background:var(--surface);border:1px solid var(--border);transition:border-color .15s}
.step-card .idx{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:var(--surface2);color:var(--text2);flex-shrink:0}
.step-card .info{flex:1;min-width:0}
.step-card .type{font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.step-card .desc{font-size:11px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.step-card .pill{font-size:10px;padding:2px 8px;border-radius:8px;background:var(--surface2);color:var(--text2);font-weight:600}
.actions{display:flex;gap:8px;margin-bottom:20px}
.btn{display:inline-flex;align-items:center;gap:6px;padding:9px 20px;border-radius:8px;border:none;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s}
.btn-primary{background:var(--primary);color:#fff}
.btn-primary:hover{background:var(--primary2)}
.btn-primary:disabled{opacity:.5;cursor:not-allowed}
.btn-secondary{background:var(--surface2);color:var(--text);border:1px solid var(--border)}
.btn-secondary:hover{background:var(--border)}
.result-section{border-top:1px solid var(--border);padding-top:20px;margin-top:20px}
.result-step{display:flex;align-items:flex-start;gap:12px;padding:10px 14px;border-radius:8px;margin-bottom:6px;border:1px solid var(--border);background:var(--surface)}
.result-step .icon{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0;margin-top:1px}
.result-step .icon.ok{background:rgba(0,184,148,.15);color:var(--success)}
.result-step .icon.fail{background:rgba(225,112,85,.15);color:var(--error)}
.result-step .info{flex:1;min-width:0}
.result-step .info .label{font-size:13px;font-weight:600}
.result-step .info .meta{font-size:11px;color:var(--text2);margin-top:2px}
.result-step .info .output{font-size:12px;color:var(--accent);margin-top:4px;padding:6px 10px;background:var(--bg);border-radius:4px;font-family:'Consolas','Courier New',monospace;white-space:pre-wrap;word-break:break-all}
.result-step .info .error{font-size:12px;color:var(--error);margin-top:4px;padding:6px 10px;background:rgba(225,112,85,.08);border-radius:4px;font-family:'Consolas','Courier New',monospace}
.result-summary{display:flex;gap:12px;margin-bottom:16px}
.summary-card{flex:1;padding:14px;border-radius:8px;background:var(--surface);border:1px solid var(--border);text-align:center}
.summary-card .val{font-size:22px;font-weight:700}
.summary-card .val.green{color:var(--success)}
.summary-card .val.red{color:var(--error)}
.summary-card .lbl{font-size:11px;color:var(--text2);margin-top:2px}
.spinner{width:16px;height:16px;border:2px solid rgba(255,255,255,.2);border-top-color:#fff;border-radius:50%;animation:spin .6s linear infinite;display:inline-block}
@keyframes spin{to{transform:rotate(360deg)}}
.hidden{display:none!important}
.json-view{background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:14px;font-family:'Consolas','Courier New',monospace;font-size:12px;line-height:1.6;overflow-x:auto;white-space:pre;max-height:400px;overflow-y:auto}
.tag{display:inline-block;font-size:10px;padding:2px 7px;border-radius:6px;font-weight:600;margin-right:4px;margin-bottom:4px;background:var(--surface2);color:var(--text2)}
.tag-shell{background:rgba(108,92,231,.15);color:#a29bfe}
.tag-print{background:rgba(0,184,148,.15);color:var(--success)}
.tag-delay{background:rgba(253,203,110,.15);color:#fdcb6e}
.tag-write_file{background:rgba(116,185,255,.15);color:var(--accent)}
.tag-read_file{background:rgba(253,121,168,.15);color:#fd79a8}
.tag-transform_text{background:rgba(255,159,243,.15);color:#ff9ff3}
.empty-state{text-align:center;padding:40px 20px;color:var(--text2)}
.empty-state .icon{font-size:36px;margin-bottom:12px}
.empty-state p{font-size:14px}
</style>
</head>
<body>
<div class="sidebar">
  <div class="sidebar-header">
    <h1>⚡ TaskForge</h1>
    <div class="sub">task automation engine</div>
  </div>
  <div class="sidebar-input">
    <input type="text" id="searchInput" placeholder="Search tasks..." oninput="filterTasks()">
  </div>
  <div class="task-list" id="taskList"></div>
</div>
<div class="main">
  <div class="header">
    <h2 id="headerTitle">Select a task</h2>
    <span id="headerBadge" class="badge hidden"></span>
  </div>
  <div class="content" id="mainContent">
    <div class="welcome" id="welcome">
      <div class="logo">⚡</div>
      <h2>Welcome to TaskForge</h2>
      <p>Select a task from the sidebar to view its details, inspect the steps, and run it. TaskForge executes JSON-defined workflows step-by-step.</p>
    </div>
    <div id="taskDetail" class="hidden"></div>
    <div id="resultArea" class="hidden"></div>
    <div id="jsonView" class="hidden"></div>
  </div>
</div>
<script>
const API = '';
let allTasks = [];
let currentTask = null;

async function api(path, opts = {}) {
  const r = await fetch(API + path, opts);
  if (!r.ok) { const e = await r.json().catch(()=>({error:r.statusText})); throw new Error(e.error||r.statusText); }
  return r.json();
}

async function loadTasks() {
  try {
    const data = await api('/api/tasks');
    allTasks = data.tasks || [];
    renderTaskList(allTasks);
    if (window.location.hash) {
      const name = decodeURIComponent(window.location.hash.slice(1));
      const t = allTasks.find(x => x.name === name);
      if (t) selectTask(t.name);
    }
  } catch(e) {
    document.getElementById('taskList').innerHTML = \`<div class="empty-state"><p>Failed to load tasks: \${e.message}</p></div>\`;
  }
}

function filterTasks() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const filtered = allTasks.filter(t => t.name.toLowerCase().includes(q) || (t.title||'').toLowerCase().includes(q));
  renderTaskList(filtered);
}

function renderTaskList(tasks) {
  const el = document.getElementById('taskList');
  if (tasks.length === 0) {
    el.innerHTML = '<div class="empty-state"><p>No tasks found</p></div>';
    return;
  }
  el.innerHTML = tasks.map(t => \`
    <div class="task-item\${t.name === currentTask?.name ? ' active' : ''}" onclick="selectTask('\${t.name}')">
      <div class="icon">📋</div>
      <div class="info">
        <div class="name">\${t.title || t.name}</div>
        <div class="meta">\${t.steps} step\${t.steps !== 1 ? 's' : ''}</div>
      </div>
    </div>
  \`).join('');
}

async function selectTask(name) {
  window.location.hash = name;
  document.getElementById('welcome').classList.add('hidden');
  document.getElementById('resultArea').classList.add('hidden');
  document.getElementById('jsonView').classList.add('hidden');
  
  try {
    const task = await api('/api/tasks/' + encodeURIComponent(name));
    currentTask = task;
    renderTaskList(allTasks);
    document.getElementById('headerTitle').textContent = '📋 ' + (task.title || task.name);
    document.getElementById('headerBadge').textContent = task.steps.length + ' step' + (task.steps.length !== 1 ? 's' : '');
    document.getElementById('headerBadge').classList.remove('hidden');
    
    const detail = document.getElementById('taskDetail');
    detail.classList.remove('hidden');
    detail.innerHTML = \`
      <div class="detail-section">
        \${task.description ? \`<div class="desc">\${escHtml(task.description)}</div>\` : ''}
        <div class="actions">
          <button class="btn btn-primary" onclick="runTask('\${task.name}')" id="runBtn">
            ▶ Run Task
          </button>
          <button class="btn btn-secondary" onclick="toggleJson('\${task.name}')">📋 View JSON</button>
        </div>
        <h3>Steps (\${task.steps.length})</h3>
        <div class="steps-list">
          \${task.steps.map((s,i) => \`
            <div class="step-card">
              <div class="idx">\${i}</div>
              <div class="info">
                <div class="type">\${escHtml(s.description || s.type)}</div>
                <div class="desc">type: \${s.type}</div>
              </div>
              <span class="tag tag-\${s.type}">\${s.type}</span>
            </div>
          \`).join('')}
        </div>
      </div>
    \`;
  } catch(e) {
    document.getElementById('headerTitle').textContent = 'Error loading task';
    document.getElementById('taskDetail').innerHTML = \`<div class="empty-state"><p>\${escHtml(e.message)}</p></div>\`;
  }
}

async function runTask(name) {
  const btn = document.getElementById('runBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Running...';
  
  document.getElementById('jsonView').classList.add('hidden');
  const area = document.getElementById('resultArea');
  area.classList.remove('hidden');
  area.innerHTML = '<div style="text-align:center;padding:20px"><span class="spinner"></span><p style="margin-top:8px;color:var(--text2)">Executing task...</p></div>';
  
  try {
    const result = await api('/api/tasks/' + encodeURIComponent(name) + '/run', { method: 'POST' });
    renderResult(result);
  } catch(e) {
    area.innerHTML = \`<div class="empty-state"><div class="icon">❌</div><p>\${escHtml(e.message)}</p></div>\`;
  } finally {
    btn.disabled = false;
    btn.innerHTML = '▶ Run Task';
  }
}

function renderResult(result) {
  const area = document.getElementById('resultArea');
  const ok = result.steps.filter(s => s.success).length;
  const total = result.steps.length;
  
  area.innerHTML = \`
    <div class="result-section">
      <div class="result-summary">
        <div class="summary-card">
          <div class="val \${result.success ? 'green' : 'red'}">\${result.success ? '✓' : '✗'}</div>
          <div class="lbl">Status</div>
        </div>
        <div class="summary-card">
          <div class="val">\${ok}/\${total}</div>
          <div class="lbl">Steps passed</div>
        </div>
        <div class="summary-card">
          <div class="val">\${result.totalDurationMs}ms</div>
          <div class="lbl">Duration</div>
        </div>
      </div>
      <h3 style="font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:var(--text2);margin-bottom:10px">Execution Log</h3>
      \${result.steps.map(s => {
        const color = s.success ? 'ok' : 'fail';
        const icon = s.success ? '✓' : '✗';
        return \`
          <div class="result-step">
            <div class="icon \${color}">\${icon}</div>
            <div class="info">
              <div class="label">\${escHtml(s.stepId)}</div>
              <div class="meta">\${s.stepType} · \${s.durationMs}ms</div>
              \${s.output != null ? \`<div class="output">\${escHtml(String(s.output).slice(0,500))}</div>\` : ''}
              \${s.error ? \`<div class="error">\${escHtml(s.error)}</div>\` : ''}
            </div>
          </div>
        \`;
      }).join('')}
    </div>
  \`;
}

let showingJson = false;
async function toggleJson(name) {
  showingJson = !showingJson;
  const el = document.getElementById('jsonView');
  if (!showingJson) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  try {
    const data = await api('/api/tasks/' + encodeURIComponent(name) + '/content');
    el.innerHTML = '<h3 style="font-size:13px;font-weight:600;margin-bottom:8px;color:var(--text2)">Task JSON</h3><div class="json-view">' + escHtml(JSON.stringify(data, null, 2)) + '</div>';
  } catch(e) {
    el.innerHTML = \`<p style="color:var(--error)">\${escHtml(e.message)}</p>\`;
  }
}

function escHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

loadTasks();
</script>
</body>
</html>
`;
