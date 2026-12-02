const STORAGE_KEY = "feeling_kk_recap_full_auto_v1";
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
const speechLangEl = document.getElementById("speechLang");
const narrationTextEl = document.getElementById("narrationText");

const fullAutoBtn = document.getElementById("fullAutoBtn");
const listenVideoBtn = document.getElementById("listenVideoBtn");
const playSyncedBtn = document.getElementById("playSyncedBtn");
const addLineBtn = document.getElementById("addLineBtn");

const totalDurationDisplayEl = document.getElementById("totalDurationDisplay");
const linesListEl = document.getElementById("linesList");
const exportSrtBtn = document.getElementById("exportSrtBtn");
const copyAllBtn = document.getElementById("copyAllBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");

let syncTimerId = null;
let lastSpokenIndex = -1;
let activeRecognizer = null;

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  return {
    sourceUrl: "",
    title: "",
    caption: "",
    hashtags: "#movierecap #shortdrama #cinema #story #film",
    lines: []
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function validateHashtags(text) {
  if ((text || "").toLowerCase().includes("#fyp")) {
    hashtagWarningEl.textContent = "(#fyp မထည့်ပါနှင့်)";
  } else {
    hashtagWarningEl.textContent = "";
  }
}

function syncInputs() {
  sourceUrlEl.value = state.sourceUrl || "";
  postTitleEl.value = (state.title || "").slice(0, 30);
  titleCountEl.textContent = postTitleEl.value.length;
  postCaptionEl.value = state.caption || "";
  postHashtagsEl.value = state.hashtags || "";
  validateHashtags(state.hashtags || "");
}

function speakText(text) {
  if (!("speechSynthesis" in window) || !text) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1.0;
  window.speechSynthesis.speak(utter);
}

function formatSrtTime(totalSeconds) {
  const safeSec = Math.max(0, Number(totalSeconds) || 0);
  const hours = Math.floor(safeSec / 3600);
  const minutes = Math.floor((safeSec % 3600) / 60);
  const seconds = Math.floor(safeSec % 60);
  const milliseconds = Math.floor((safeSec - Math.floor(safeSec)) * 1000);

  const pad = (n, len = 2) => String(n).padStart(len, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(milliseconds, 3)}`;
}

function downloadSrt(lines) {
  if (!lines || lines.length === 0) return;
  const srtContent = lines
    .map((item, idx) => [
      idx + 1,
      `${formatSrtTime(item.start)} --> ${formatSrtTime(item.end)}`,
      (item.text || "").trim(),
      ""
    ].join("\n"))
    .join("\n");

  const blob = new Blob([srtContent], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(state.title || "feeling-kk-recap").trim().replace(/\s+/g, "-") || "feeling-kk-recap"}.srt`;
  a.click();
  URL.revokeObjectURL(url);
}

function estimateSpeechSeconds(text, minSec = 2.5, maxSec = 7.0) {
  const clean = (text || "").trim();
  if (!clean) return minSec;
  const rawSec = clean.length / 11 + 1.0;
  return Number(Math.min(maxSec, Math.max(minSec, rawSec)).toFixed(2));
}

function extractVideoFrames(videoEl, sampleCount = 16) {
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
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
      }
      frames.push({
        time: times[idx],
        brightness: sum / (canvas.width * canvas.height)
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
    const end = duration && isFinite(duration) ? Number(duration.toFixed(2)) : 15;
    return [{ start: 0, end, sceneNo: 1 }];
  }

  const segments = [];
  let start = 0;
  let sceneNo = 1;

  for (let i = 1; i < frames.length; i++) {
    const diff = Math.abs(frames[i].brightness - frames[i - 1].brightness);
    if (diff > 18) {
      const end = frames[i].time;
      if (end - start >= 2.0) {
        segments.push({ start, end, sceneNo: sceneNo++ });
        start = end;
      }
    }
  }

  const finalEnd = duration && isFinite(duration) ? Number(duration.toFixed(2)) : start + 5;
  if (finalEnd > start) {
    segments.push({ start, end: finalEnd, sceneNo: sceneNo++ });
  }

  return segments.length > 0 ? segments : [{ start: 0, end: finalEnd, sceneNo: 1 }];
}

function autoFillMetadata(sceneCount, totalSec) {
  if (!state.title) {
    state.title = "Hidden Twist Recap".slice(0, 30);
  }
  if (!state.caption) {
    state.caption = `Watch till the end (${Math.round(totalSec)}s, ${sceneCount} scenes) 🔥`;
  }
  if (!state.hashtags || state.hashtags.toLowerCase().includes("#fyp")) {
    state.hashtags = "#movierecap #shortdrama #cinema #story #film";
  }
  syncInputs();
}

async function runFullAutoPipeline() {
  const hasVideo = Boolean(videoPlayerEl.src && videoPlayerEl.duration && isFinite(videoPlayerEl.duration));
  const duration = hasVideo ? videoPlayerEl.duration : 24;

  let segments = [];
  if (hasVideo) {
    const frames = await extractVideoFrames(videoPlayerEl, 16);
    segments = detectSceneSegments(frames, duration);
  } else {
    const chunk = 6;
    const count = Math.max(1, Math.ceil(duration / chunk));
    for (let i = 0; i < count; i++) {
      segments.push({
        start: Number((i * chunk).toFixed(2)),
        end: Number(Math.min(duration, (i + 1) * chunk).toFixed(2)),
        sceneNo: i + 1
      });
    }
  }

  let cursor = 0;
  const generatedLines = segments.map((seg) => {
    const text = `Scene ${seg.sceneNo} (${seg.start.toFixed(1)}s-${seg.end.toFixed(1)}s) auto recap narration.`;
    const span = Math.max(2.0, seg.end - seg.start);
    const neededDur = estimateSpeechSeconds(text, 2.5, Math.min(7.5, span));

    const start = Number(Math.max(cursor, seg.start).toFixed(2));
    const end = Number(Math.min(duration, Math.max(start + neededDur, seg.end)).toFixed(2));
    const safeEnd = end > start ? end : Number((start + 2.5).toFixed(2));
    cursor = safeEnd;

    return {
      start,
      end: safeEnd,
      duration: Number((safeEnd - start).toFixed(2)),
      text
    };
  });

  state.lines = generatedLines;
  autoFillMetadata(generatedLines.length, cursor);
  saveState();
  renderLines();
  downloadSrt(state.lines);
}

// Auto listen via Web Speech API while video plays
if (listenVideoBtn) {
  listenVideoBtn.addEventListener("click", () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("ဒီ Browser မှာ Speech Recognition မရနိုင်ပါ။ Full Auto ခလုတ်ကို သုံးပါ။");
      return;
    }

    if (activeRecognizer) {
      activeRecognizer.stop();
      activeRecognizer = null;
      listenVideoBtn.textContent = "Auto Listen Audio";
      return;
    }

    const rec = new SpeechRec();
    rec.lang = (speechLangEl.value || "en-US").trim();
    rec.continuous = true;
    rec.interimResults = false;

    rec.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const spoken = event.results[i][0].transcript.trim();
          if (!spoken) continue;
          const now = Number((videoPlayerEl.currentTime || 0).toFixed(2));
          const dur = estimateSpeechSeconds(spoken, 2.0, 7.0);
          state.lines.push({
            start: now,
            end: Number((now + dur).toFixed(2)),
            duration: dur,
            text: spoken
          });
          saveState();
          renderLines();
        }
      }
    };

    rec.onend = () => {
      activeRecognizer = null;
      listenVideoBtn.textContent = "Auto Listen Audio";
    };

    activeRecognizer = rec;
    listenVideoBtn.textContent = "Listening... (Tap to Stop)";
    rec.start();
    if (videoPlayerEl.src && videoPlayerEl.paused) {
      videoPlayerEl.play();
    }
  });
}

if (fullAutoBtn) {
  fullAutoBtn.addEventListener("click", async () => {
    const oldText = fullAutoBtn.textContent;
    fullAutoBtn.disabled = true;
    fullAutoBtn.textContent = "Auto Running...";
    try {
      await runFullAutoPipeline();
      fullAutoBtn.textContent = "Auto Done + SRT Saved!";
    } catch (e) {
      alert("Auto လုပ်ဆောင်ရာတွင် အမှားဖြစ်သွားပါသည်။");
    } finally {
      setTimeout(() => {
        fullAutoBtn.disabled = false;
        fullAutoBtn.textContent = oldText;
      }, 1500);
    }
  });
}

if (playSyncedBtn) {
  playSyncedBtn.addEventListener("click", () => {
    if (!videoPlayerEl.src) {
      alert("အရင် Video ဖိုင်တစ်ခု တင်ပါ။");
      return;
    }
    if (state.lines.length === 0) {
      alert("Script line များ မရှိသေးပါ။");
      return;
    }

    lastSpokenIndex = -1;
    videoPlayerEl.currentTime = state.lines[0].start || 0;
    videoPlayerEl.play();

    if (syncTimerId) clearInterval(syncTimerId);
    syncTimerId = setInterval(() => {
      if (videoPlayerEl.ended) {
        clearInterval(syncTimerId);
        syncTimerId = null;
        return;
      }
      if (videoPlayerEl.paused) return;

      const t = videoPlayerEl.currentTime;
      const idx = state.lines.findIndex((l) => t >= l.start && t <= l.end);
      if (idx !== -1) {
        liveSubtitleEl.textContent = state.lines[idx].text;
        if (idx !== lastSpokenIndex) {
          lastSpokenIndex = idx;
          speakText(state.lines[idx].text);
        }
      } else {
        liveSubtitleEl.textContent = "";
      }
    }, 250);
  });
}

videoFileInputEl.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  videoPlayerEl.src = URL.createObjectURL(file);
  videoWrapperEl.style.display = "block";
});

videoPlayerEl.addEventListener("timeupdate", () => {
  const t = videoPlayerEl.currentTime;
  currentTimeDisplayEl.textContent = `${t.toFixed(2)}s`;
  const active = state.lines.find((l) => t >= l.start && t <= l.end);
  liveSubtitleEl.textContent = active ? active.text : "";
});

captureStartBtn.addEventListener("click", () => {
  const t = Number(videoPlayerEl.currentTime.toFixed(2));
  startSecEl.value = t;
  if (!endSecEl.value || Number(endSecEl.value) <= t) {
    endSecEl.value = (t + 4).toFixed(2);
  }
});

captureEndBtn.addEventListener("click", () => {
  endSecEl.value = Number(videoPlayerEl.currentTime.toFixed(2));
});

sourceUrlEl.addEventListener("input", () => {
  state.sourceUrl = sourceUrlEl.value;
  saveState();
});

postTitleEl.addEventListener("input", () => {
  state.title = postTitleEl.value.slice(0, 30);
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

addLineBtn.addEventListener("click", () => {
  const text = narrationTextEl.value.trim();
  if (!text) return;

  const lastEnd = state.lines.length > 0 ? state.lines[state.lines.length - 1].end : 0;
  const start = startSecEl.value !== "" ? Number(startSecEl.value) : lastEnd;
  const end = endSecEl.value !== "" && Number(endSecEl.value) > start
    ? Number(endSecEl.value)
    : Number((start + estimateSpeechSeconds(text)).toFixed(2));

  state.lines.push({
    start,
    end,
    duration: Number((end - start).toFixed(2)),
    text
  });

  narrationTextEl.value = "";
  startSecEl.value = end;
  endSecEl.value = (end + 4).toFixed(2);
  saveState();
  renderLines();
});

function escapeHtml(str) {
  return (str || "")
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
      <div class="line-meta">#${index + 1} | ${Number(item.start).toFixed(2)}s → ${Number(item.end).toFixed(2)}s (${Number(item.duration).toFixed(1)}s)</div>
      <div>${escapeHtml(item.text)}</div>
      <div class="line-actions">
        <button type="button" onclick="seekVideo(${item.start})">Play At</button>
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

exportSrtBtn.addEventListener("click", () => downloadSrt(state.lines));

copyAllBtn.addEventListener("click", () => {
  const formatted = [
    `Title: ${state.title}`,
    `Caption: ${state.caption}`,
    `Hashtags: ${state.hashtags}`,
    "",
    ...state.lines.map((l, i) => `${i + 1}. [${Number(l.start).toFixed(1)}s - ${Number(l.end).toFixed(1)}s] ${l.text}`)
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
