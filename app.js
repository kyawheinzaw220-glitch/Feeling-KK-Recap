const STORAGE_KEY = "feeling_kk_recap_v2";
let state = loadState();

const sourceUrlEl = document.getElementById("sourceUrl");
const videoFileInputEl = document.getElementById("videoFileInput");
const videoWrapperEl = document.getElementById("videoWrapper");
const videoPlayerEl = document.getElementById("videoPlayer");
const liveSubtitleEl = document.getElementById("liveSubtitle");
const currentTimeDisplayEl = document.getElementById("currentTimeDisplay");
const captureStartBtn = document.getElementById("captureStartBtn");
const captureEndBtn = document.getElementById("captureEndBtn");

const postTitleEl = document.getElementById("postTitle");
const titleCountEl = document.getElementById("titleCount");
const postCaptionEl = document.getElementById("postCaption");
const postHashtagsEl = document.getElementById("postHashtags");
const hashtagWarningEl = document.getElementById("hashtagWarning");

const startSecEl = document.getElementById("startSec");
const endSecEl = document.getElementById("endSec");
const durationSecEl = document.getElementById("durationSec");
const narrationTextEl = document.getElementById("narrationText");
const addLineBtn = document.getElementById("addLineBtn");
const previewVoiceBtn = document.getElementById("previewVoiceBtn");
const autoChainBtn = document.getElementById("autoChainBtn");

const totalDurationDisplayEl = document.getElementById("totalDurationDisplay");
const linesListEl = document.getElementById("linesList");
const exportSrtBtn = document.getElementById("exportSrtBtn");
const copyAllBtn = document.getElementById("copyAllBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  return {
    sourceUrl: "",
    title: "",
    caption: "",
    hashtags: "",
    lines: []
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function validateHashtags(text) {
  if (text.toLowerCase().includes("#fyp")) {
    hashtagWarningEl.textContent = "(#fyp မထည့်ပါနှင့်)";
  } else {
    hashtagWarningEl.textContent = "";
  }
}

function syncInputs() {
  sourceUrlEl.value = state.sourceUrl || "";
  postTitleEl.value = state.title || "";
  titleCountEl.textContent = (state.title || "").length;
  postCaptionEl.value = state.caption || "";
  postHashtagsEl.value = state.hashtags || "";
  validateHashtags(state.hashtags || "");
}

// Video Upload & Live Sync
videoFileInputEl.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  videoPlayerEl.src = url;
  videoWrapperEl.style.display = "block";
});

videoPlayerEl.addEventListener("timeupdate", () => {
  const t = videoPlayerEl.currentTime;
  currentTimeDisplayEl.textContent = `${t.toFixed(2)}s`;

  const activeLine = state.lines.find((l) => t >= l.start && t <= l.end);
  liveSubtitleEl.textContent = activeLine ? activeLine.text : "";
});

captureStartBtn.addEventListener("click", () => {
  const t = Number(videoPlayerEl.currentTime.toFixed(2));
  startSecEl.value = t;
  const dur = Number(durationSecEl.value) || 4;
  endSecEl.value = (t + dur).toFixed(2);
});

captureEndBtn.addEventListener("click", () => {
  const t = Number(videoPlayerEl.currentTime.toFixed(2));
  endSecEl.value = t;
  const start = Number(startSecEl.value) || 0;
  if (t > start) {
    durationSecEl.value = (t - start).toFixed(2);
  }
});

// Metadata Listeners
sourceUrlEl.addEventListener("input", () => {
  state.sourceUrl = sourceUrlEl.value;
  saveState();
});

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
  validateHashtags(state.hashtags);
  saveState();
});

// Add Line
addLineBtn.addEventListener("click", () => {
  const text = narrationTextEl.value.trim();
  if (!text) return;

  const lastEnd = state.lines.length > 0 ? state.lines[state.lines.length - 1].end : 0;
  const start = startSecEl.value !== "" ? Number(startSecEl.value) : lastEnd;
  const dur = Math.max(0.5, Number(durationSecEl.value) || 4);
  const end = endSecEl.value !== "" && Number(endSecEl.value) > start
    ? Number(endSecEl.value)
    : Number((start + dur).toFixed(2));

  state.lines.push({
    start,
    end,
    duration: Number((end - start).toFixed(2)),
    text
  });

  narrationTextEl.value = "";
  startSecEl.value = end;
  endSecEl.value = (end + dur).toFixed(2);

  saveState();
  renderLines();
});

// Auto-Sync All Times sequentially
autoChainBtn.addEventListener("click", () => {
  let cursor = 0;
  state.lines = state.lines.map((item) => {
    const dur = Math.max(0.5, Number(item.duration) || 4);
    const start = Number(cursor.toFixed(2));
    const end = Number((cursor + dur).toFixed(2));
    cursor = end;
    return { ...item, start, end, duration: dur };
  });
  saveState();
  renderLines();
});

// Browser TTS Voice Preview
function speakText(text) {
  if (!("speechSynthesis" in window)) {
    alert("ဒီ Browser မှာ TTS Voice မရနိုင်ပါ။");
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1.0;
  window.speechSynthesis.speak(utter);
}

previewVoiceBtn.addEventListener("click", () => {
  const text = narrationTextEl.value.trim();
  if (text) speakText(text);
});

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderLines() {
  linesListEl.innerHTML = "";
  const totalSec = state.lines.reduce((acc, l) => acc + (Number(l.duration) || 0), 0);
  totalDurationDisplayEl.textContent = `${totalSec.toFixed(1)}s`;

  if (state.lines.length === 0) {
    linesListEl.innerHTML = "<p style='color:#94a3b8'>Script line မထည့်ရသေးပါ။</p>";
    return;
  }

  state.lines.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "line-item";
    div.innerHTML = `
      <div class="line-meta">#${index + 1} | ${item.start.toFixed(2)}s → ${item.end.toFixed(2)}s (${item.duration.toFixed(1)}s)</div>
      <div>${escapeHtml(item.text)}</div>
      <div class="line-actions">
        <button type="button" onclick="seekVideo(${item.start})">Play Video At</button>
        <button type="button" class="secondary" onclick="speakLine(${index})">Voice</button>
        <button type="button" class="secondary" onclick="copySingleLine(${index})">Copy</button>
        <button type="button" class="secondary" onclick="deleteLine(${index})">Delete</button>
      </div>
    `;
    linesListEl.appendChild(div);
  });
}

window.seekVideo = function (sec) {
  if (videoPlayerEl.src) {
    videoPlayerEl.currentTime = sec;
    videoPlayerEl.play();
  }
};

window.speakLine = function (index) {
  const text = state.lines[index]?.text;
  if (text) speakText(text);
};

window.copySingleLine = function (index) {
  const text = state.lines[index]?.text || "";
  navigator.clipboard.writeText(text);
};

window.deleteLine = function (index) {
  state.lines.splice(index, 1);
  saveState();
  renderLines();
};

// SRT Generator
function formatSrtTime(totalSeconds) {
  const safeSec = Math.max(0, Number(totalSeconds) || 0);
  const hours = Math.floor(safeSec / 3600);
  const minutes = Math.floor((safeSec % 3600) / 60);
  const seconds = Math.floor(safeSec % 60);
  const milliseconds = Math.floor((safeSec - Math.floor(safeSec)) * 1000);

  const pad = (n, len = 2) => String(n).padStart(len, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(milliseconds, 3)}`;
}

exportSrtBtn.addEventListener("click", () => {
  if (state.lines.length === 0) return;

  const srtContent = state.lines
    .map((item, idx) => {
      return [
        idx + 1,
        `${formatSrtTime(item.start)} --> ${formatSrtTime(item.end)}`,
        item.text.trim(),
        ""
      ].join("\n");
    })
    .join("\n");

  const blob = new Blob([srtContent], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(state.title || "feeling-kk-recap").replace(/\s+/g, "-")}.srt`;
  a.click();
  URL.revokeObjectURL(url);
});

copyAllBtn.addEventListener("click", () => {
  const formatted = [
    `Title: ${state.title}`,
    `Caption: ${state.caption}`,
    `Hashtags: ${state.hashtags}`,
    "",
    ...state.lines.map((l, i) => `${i + 1}. [${l.start.toFixed(1)}s - ${l.end.toFixed(1)}s] ${l.text}`)
  ].join("\n");

  navigator.clipboard.writeText(formatted);
});

exportJsonBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "feeling-kk-recap.json";
  a.click();
  URL.revokeObjectURL(url);
});

syncInputs();
renderLines();
// --- AUTO SCENE SCANNER & AUTO SCRIPT GENERATOR ---
const autoScriptBtn = document.getElementById("autoScriptBtn");
const scanScenesBtn = document.getElementById("scanScenesBtn");

function extractVideoFrames(videoEl, sampleCount = 12) {
  return new Promise((resolve) => {
    const duration = videoEl.duration;
    if (!duration || !isFinite(duration)) {
      resolve([]);
      return;
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = 160;
    canvas.height = 90;

    const times = [];
    const step = duration / sampleCount;
    for (let i = 0; i < sampleCount; i++) {
      times.push(Number((i * step).toFixed(2)));
    }

    const frames = [];
    let idx = 0;
    const prevTime = videoEl.currentTime;

    function captureNext() {
      if (idx >= times.length) {
        videoEl.currentTime = prevTime;
        resolve(frames);
        return;
      }
      videoEl.currentTime = times[idx];
    }

    function onSeeked() {
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

      // Average brightness calculation
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
      }
      const avgBrightness = sum / (canvas.width * canvas.height);

      frames.push({
        time: times[idx],
        brightness: avgBrightness
      });

      idx++;
      captureNext();
    }

    videoEl.addEventListener("seeked", onSeeked, { once: false });
    captureNext();

    setTimeout(() => {
      videoEl.removeEventListener("seeked", onSeeked);
      resolve(frames);
    }, 6000);
  });
}

function detectSceneSegments(frames, duration) {
  if (!frames || frames.length === 0) {
    return [{ start: 0, end: Math.min(10, duration || 10), sceneNo: 1 }];
  }

  const segments = [];
  let start = 0;
  let sceneNo = 1;

  for (let i = 1; i < frames.length; i++) {
    const diff = Math.abs(frames[i].brightness - frames[i - 1].brightness);
    if (diff > 18) {
      const end = frames[i].time;
      if (end - start >= 1.5) {
        segments.push({ start, end, sceneNo: sceneNo++ });
        start = end;
      }
    }
  }

  const finalEnd = duration && isFinite(duration) ? Number(duration.toFixed(2)) : start + 5;
  if (finalEnd > start) {
    segments.push({ start, end: finalEnd, sceneNo: sceneNo++ });
  }

  return segments.length > 0
    ? segments
    : [{ start: 0, end: finalEnd, sceneNo: 1 }];
}

function trySpeechRecognition(onResultCallback, onEndCallback) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    onEndCallback(null);
    return;
  }

  try {
    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    let transcript = "";
    rec.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }
    };

    rec.onerror = () => onEndCallback(transcript.trim() || null);
    rec.onend = () => onEndCallback(transcript.trim() || null);

    rec.start();
    setTimeout(() => {
      try { rec.stop(); } catch (e) {}
    }, 4000);
  } catch (e) {
    onEndCallback(null);
  }
}

if (scanScenesBtn) {
  scanScenesBtn.addEventListener("click", async () => {
    if (!videoPlayerEl.src) {
      alert("အရင် Video ဖိုင်တစ်ခု တင်ပါ။");
      return;
    }
    scanScenesBtn.textContent = "Scanning Scenes...";
    const frames = await extractVideoFrames(videoPlayerEl, 12);
    const segments = detectSceneSegments(frames, videoPlayerEl.duration);

    state.lines = segments.map((seg) => ({
      start: Number(seg.start.toFixed(2)),
      end: Number(seg.end.toFixed(2)),
      duration: Number(Math.max(0.5, seg.end - seg.start).toFixed(2)),
      text: `Scene ${seg.sceneNo} (${seg.start.toFixed(1)}s - ${seg.end.toFixed(1)}s): ဒီမြင်ကွင်းအတွက် Recap narration ထည့်ပါ။`
    }));

    saveState();
    renderLines();
    scanScenesBtn.textContent = "Scan Video Scenes";
  });
}

if (autoScriptBtn) {
  autoScriptBtn.addEventListener("click", async () => {
    if (!videoPlayerEl.src) {
      alert("အရင် Video ဖိုင်တစ်ခု တင်ပါ။");
      return;
    }

    autoScriptBtn.textContent = "Reading Audio & Scenes...";
    const frames = await extractVideoFrames(videoPlayerEl, 12);
    const segments = detectSceneSegments(frames, videoPlayerEl.duration);

    trySpeechRecognition(null, (heardText) => {
      state.lines = segments.map((seg, i) => {
        const baseDraft = heardText
          ? `[Audio: ${heardText.slice(0, 60)}...] Scene ${seg.sceneNo} narration draft.`
          : `Scene ${seg.sceneNo} (${seg.start.toFixed(1)}s - ${seg.end.toFixed(1)}s) အတွက် Recap script draft.`;

        return {
          start: Number(seg.start.toFixed(2)),
          end: Number(seg.end.toFixed(2)),
          duration: Number(Math.max(0.5, seg.end - seg.start).toFixed(2)),
          text: i === 0 && heardText ? `${heardText} — ${baseDraft}` : baseDraft
        };
      });

      saveState();
      renderLines();
      autoScriptBtn.textContent = "Auto Script (Audio + Scene)";
    });
  });
}
