const STORAGE_KEY = "movie_recap_workflow_v1";

let state = loadState();

const postTitleEl = document.getElementById("postTitle");
const titleCountEl = document.getElementById("titleCount");
const postCaptionEl = document.getElementById("postCaption");
const postHashtagsEl = document.getElementById("postHashtags");
const sceneTagEl = document.getElementById("sceneTag");
const durationSecEl = document.getElementById("durationSec");
const narrationTextEl = document.getElementById("narrationText");
const addLineBtn = document.getElementById("addLineBtn");
const linesListEl = document.getElementById("linesList");
const copyAllBtn = document.getElementById("copyAllBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return {
    title: "",
    caption: "",
    hashtags: "",
    lines: []
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function syncMetaInputs() {
  postTitleEl.value = state.title;
  titleCountEl.textContent = state.title.length;
  postCaptionEl.value = state.caption;
  postHashtagsEl.value = state.hashtags;
}

function renderLines() {
  linesListEl.innerHTML = "";
  if (state.lines.length === 0) {
    linesListEl.innerHTML = "<p style='color:#94a3b8'>No lines added yet.</p>";
    return;
  }

  state.lines.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "line-item";
    div.innerHTML = `
      <div class="line-meta">#${index + 1} | ${item.scene || "No time"} | ${item.duration || 0}s</div>
      <div>${escapeHtml(item.text)}</div>
      <div class="line-actions">
        <button onclick="copySingleLine(${index})">Copy Line</button>
        <button class="secondary" onclick="deleteLine(${index})">Delete</button>
      </div>
    `;
    linesListEl.appendChild(div);
  });
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

postTitleEl.addEventListener("input", () => {
  state.title = postTitleEl.value;
  titleCountEl.textContent = state.title.length;
  saveState();
});

postCaptionEl.addEventListener("input", () => {
  state.caption = postCaptionEl.value;
  saveState();
});

postHashtagsEl.addEventListener("input", () => {
  state.hashtags = postHashtagsEl.value;
  saveState();
});

addLineBtn.addEventListener("click", () => {
  const text = narrationTextEl.value.trim();
  if (!text) return;

  state.lines.push({
    scene: sceneTagEl.value.trim(),
    duration: Number(durationSecEl.value) || 0,
    text
  });

  narrationTextEl.value = "";
  saveState();
  renderLines();
});

window.copySingleLine = function (index) {
  const text = state.lines[index]?.text || "";
  navigator.clipboard.writeText(text);
};

window.deleteLine = function (index) {
  state.lines.splice(index, 1);
  saveState();
  renderLines();
};

copyAllBtn.addEventListener("click", () => {
  const formatted = [
    `Title: ${state.title}`,
    `Caption: ${state.caption}`,
    `Hashtags: ${state.hashtags}`,
    "",
    ...state.lines.map((l, i) => `${i + 1}. [${l.duration}s] ${l.text}`)
  ].join("\n");

  navigator.clipboard.writeText(formatted);
});

exportJsonBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "movie-recap-project.json";
  a.click();
  URL.revokeObjectURL(url);
});

syncMetaInputs();
renderLines();
