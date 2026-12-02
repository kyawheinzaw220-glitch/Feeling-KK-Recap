const STORAGE_KEY = "feeling_kk_recap_studio_v3";
let state = loadState();

// Tabs
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// Elements
const videoFileInput = document.getElementById("videoFileInput");
const videoPlayer = document.getElementById("videoPlayer");
const stageContainer = document.getElementById("stageContainer");
const blurBg = document.getElementById("blurBg");
const subOverlay = document.getElementById("subOverlay");
const currentTimeDisplay = document.getElementById("currentTimeDisplay");
const setStartBtn = document.getElementById("setStartBtn");
const setEndBtn = document.getElementById("setEndBtn");
const playSyncedBtn = document.getElementById("playSyncedBtn");

const ratioSelect = document.getElementById("ratioSelect");
const blurToggle = document.getElementById("blurToggle");
const mirrorToggle = document.getElementById("mirrorToggle");

const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");
const voiceRate = document.getElementById("voiceRate");
const rateVal = document.getElementById("rateVal");
const narrationText = document.getElementById("narrationText");
const translateBtn = document.getElementById("translateBtn");
const testVoiceBtn = document.getElementById("testVoiceBtn");
const addLineBtn = document.getElementById("addLineBtn");

const startSec = document.getElementById("startSec");
const endSec = document.getElementById("endSec");
const subFontSize = document.getElementById("subFontSize");
const subPosition = document.getElementById("subPosition");
const autoScenesBtn = document.getElementById("autoScenesBtn");
const downloadSrtBtn = document.getElementById("downloadSrtBtn");

const postTitle = document.getElementById("postTitle");
const titleCount = document.getElementById("titleCount");
const postCaption = document.getElementById("postCaption");
const postHashtags = document.getElementById("postHashtags");
const copyAllBtn = document.getElementById("copyAllBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");

const totalDurationDisplay = document.getElementById("totalDurationDisplay");
const quickSrtBtn = document.getElementById("quickSrtBtn");
const linesList = document.getElementById("linesList");

let syncTimer = null;
let lastIdx = -1;

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  return {
    title: "",
    caption: "",
    hashtags: "#movierecap #shortdrama #cinema #story #film",
    fontSize: 20,
    position: "pos-bottom",
    lines: []
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function applySubtitleStyle() {
  const size = Number(subFontSize.value) || 20;
  const pos = subPosition.value || "pos-bottom";
  subOverlay.style.fontSize = `${size}px`;
  subOverlay.className = `sub-overlay ${pos}`;
  state.fontSize = size;
  state.position = pos;
  // --- RENDER & DOWNLOAD RECAP VIDEO (9:16 + SUBTITLES) ---
const renderVideoBtn = document.getElementById("renderVideoBtn");
const renderStatusEl = document.getElementById("renderStatus");

if (renderVideoBtn) {
  renderVideoBtn.addEventListener("click", async () => {
    if (!videoPlayer.src) {
      alert("အရင် Video ဖိုင်တစ်ခု တင်ပါ။");
      return;
    }

    const totalEnd =
      state.lines.length > 0
        ? Math.max(...state.lines.map((l) => Number(l.end) || 0))
        : videoPlayer.duration || 10;

    const renderDuration = Math.min(videoPlayer.duration || totalEnd, totalEnd || videoPlayer.duration);

    if (!renderDuration || !isFinite(renderDuration)) {
      alert("Video အရှည်ကို ဖတ်၍မရပါ။");
      return;
    }

    // Set canvas resolution based on selected aspect ratio
    let width = 720;
    let height = 1280; // 9:16 vertical default
    if (ratioSelect.value === "ratio-16-9") {
      width = 1280;
      height = 720;
    } else if (ratioSelect.value === "ratio-1-1") {
      width = 720;
      height = 720;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // Capture canvas stream + video audio stream
    const canvasStream = canvas.captureStream(30);
    let combinedStream = canvasStream;

    try {
      const videoStream = videoPlayer.captureStream ? videoPlayer.captureStream() : null;
      if (videoStream && videoStream.getAudioTracks().length > 0) {
        combinedStream = new MediaStream([
          ...canvasStream.getVideoTracks(),
          ...videoStream.getAudioTracks()
        ]);
      }
    } catch (e) {
      // Fallback to video-only stream if audio capture blocked
    }

    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";

    const recorder = new MediaRecorder(combinedStream, { mimeType });
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(state.title || "feeling-kk-recap").replace(/\s+/g, "-")}.webm`;
      a.click();
      URL.revokeObjectURL(url);

      renderVideoBtn.disabled = false;
      renderVideoBtn.textContent = "Download Video";
      if (renderStatusEl) renderStatusEl.textContent = "Video Render ပြီးပါပြီ (Download ဆွဲပြီးပါပြီ)။";
    };

    renderVideoBtn.disabled = true;
    renderVideoBtn.textContent = "Rendering...";
    if (renderStatusEl) {
      renderStatusEl.textContent = `Video ထုတ်နေပါသည် (${renderDuration.toFixed(1)}s)... ပြီးသည်အထိ စောင့်ပါ။`;
    }

    videoPlayer.pause();
    videoPlayer.currentTime = 0;

    recorder.start();
    await videoPlayer.play();

    function drawFrame() {
      const t = videoPlayer.currentTime;

      // Background fill
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, width, height);

      // Fit video inside canvas
      const vw = videoPlayer.videoWidth || width;
      const vh = videoPlayer.videoHeight || height;
      const scale = Math.min(width / vw, height / vh);
      const drawW = vw * scale;
      const drawH = vh * scale;
      const drawX = (width - drawW) / 2;
      const drawY = (height - drawH) / 2;

      ctx.save();
      if (mirrorToggle && mirrorToggle.checked) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(videoPlayer, drawX, drawY, drawW, drawH);
      ctx.restore();

      // Draw active subtitle
      const activeLine = state.lines.find((l) => t >= l.start && t <= l.end);
      if (activeLine && activeLine.text) {
        const fontSize = Math.round((Number(subFontSize.value) || 20) * 1.6);
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.textAlign = "center";

        const text = activeLine.text.trim();
        const maxTextWidth = width - 80;
        const words = text.split(" ");
        const wrapped = [];
        let line = "";

        for (const w of words) {
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width > maxTextWidth && line) {
            wrapped.push(line);
            line = w;
          } else {
            line = test;
          }
        }
        if (line) wrapped.push(line);

        const lineHeight = fontSize + 10;
        const boxHeight = wrapped.length * lineHeight + 20;
        let boxY = height * 0.78;
        if (subPosition.value === "pos-center") boxY = height * 0.45;
        if (subPosition.value === "pos-top") boxY = height * 0.1;

        ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
        ctx.fillRect(30, boxY - fontSize, width - 60, boxHeight);

        ctx.fillStyle = "#fde047";
        wrapped.forEach((ln, idx) => {
          ctx.fillText(ln, width / 2, boxY + idx * lineHeight);
        });
      }

      if (t >= renderDuration || videoPlayer.ended) {
        videoPlayer.pause();
        recorder.stop();
        return;
      }

      requestAnimationFrame(drawFrame);
    }

    drawFrame();
  });
}

  saveState();
}

function applyVideoTransform() {
  stageContainer.className = `stage ${ratioSelect.value}`;
  blurBg.style.display = blurToggle.checked ? "block" : "none";
  videoPlayer.style.transform = mirrorToggle.checked ? "scaleX(-1)" : "none";
}

function syncUI() {
  postTitle.value = state.title || "";
  titleCount.textContent = (state.title || "").length;
  postCaption.value = state.caption || "";
  postHashtags.value = state.hashtags || "#movierecap #shortdrama #cinema #story #film";
  subFontSize.value = state.fontSize || 20;
  subPosition.value = state.position || "pos-bottom";
  applySubtitleStyle();
  applyVideoTransform();
}

function speakText(text) {
  if (!("speechSynthesis" in window) || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = Number(voiceRate.value) || 1.0;
  window.speechSynthesis.speak(u);
}

function formatSrtTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = Math.floor(s % 60);
  const ms = Math.floor((s - Math.floor(s)) * 1000);
  const p = (n, len = 2) => String(n).padStart(len, "0");
  return `${p(h)}:${p(m)}:${p(rem)},${p(ms, 3)}`;
}

function downloadSrt() {
  if (!state.lines.length) {
    alert("Script line မရှိသေးပါ။");
    return;
  }
  const content = state.lines
    .map((l, i) => [
      i + 1,
      `${formatSrtTime(l.start)} --> ${formatSrtTime(l.end)}`,
      (l.text || "").trim(),
      ""
    ].join("\n"))
    .join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(state.title || "feeling-kk-recap").replace(/\s+/g, "-")}.srt`;
  a.click();
  URL.revokeObjectURL(url);
}

// Free translation via MyMemory API
translateBtn.addEventListener("click", async () => {
  const q = narrationText.value.trim();
  if (!q) return;
  translateBtn.textContent = "Translating...";
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${sourceLang.value}|${targetLang.value}`
    );
    const data = await res.json();
    if (data?.responseData?.translatedText) {
      narrationText.value = data.responseData.translatedText;
    }
  } catch (e) {
    alert("ဘာသာပြန်ရာတွင် network ချိတ်ဆက်မှု စစ်ဆေးပါ။");
  } finally {
    translateBtn.textContent = "Translate Text";
  }
});

videoFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  videoPlayer.src = URL.createObjectURL(file);
});

videoPlayer.addEventListener("timeupdate", () => {
  const t = videoPlayer.currentTime;
  currentTimeDisplay.textContent = `${t.toFixed(2)}s`;
  const active = state.lines.find((l) => t >= l.start && t <= l.end);
  subOverlay.textContent = active ? active.text : "";
});

setStartBtn.addEventListener("click", () => {
  const t = Number(videoPlayer.currentTime.toFixed(2));
  startSec.value = t;
  endSec.value = (t + 4).toFixed(2);
});

setEndBtn.addEventListener("click", () => {
  endSec.value = Number(videoPlayer.currentTime.toFixed(2));
});

ratioSelect.addEventListener("change", applyVideoTransform);
blurToggle.addEventListener("change", applyVideoTransform);
mirrorToggle.addEventListener("change", applyVideoTransform);
voiceRate.addEventListener("input", () => (rateVal.textContent = voiceRate.value));
subFontSize.addEventListener("input", applySubtitleStyle);
subPosition.addEventListener("change", applySubtitleStyle);
testVoiceBtn.addEventListener("click", () => speakText(narrationText.value.trim()));

addLineBtn.addEventListener("click", () => {
  const text = narrationText.value.trim();
  if (!text) return;
  const s = Number(startSec.value) || 0;
  const e = Number(endSec.value) > s ? Number(endSec.value) : s + 4;
  state.lines.push({
    start: s,
    end: e,
    duration: Number((e - s).toFixed(2)),
    text
  });
  narrationText.value = "";
  startSec.value = e;
  endSec.value = (e + 4).toFixed(2);
  saveState();
  renderLines();
});

autoScenesBtn.addEventListener("click", () => {
  const dur = videoPlayer.duration && isFinite(videoPlayer.duration) ? videoPlayer.duration : 24;
  const step = 6;
  const count = Math.max(1, Math.ceil(dur / step));
  state.lines = [];
  for (let i = 0; i < count; i++) {
    const s = Number((i * step).toFixed(2));
    const e = Number(Math.min(dur, (i + 1) * step).toFixed(2));
    state.lines.push({
      start: s,
      end: e,
      duration: Number((e - s).toFixed(2)),
      text: `Scene ${i + 1} (${s.toFixed(1)}s - ${e.toFixed(1)}s) recap line`
    });
  }
  saveState();
  renderLines();
  downloadSrt();
});

playSyncedBtn.addEventListener("click", () => {
  if (!videoPlayer.src || !state.lines.length) return;
  lastIdx = -1;
  videoPlayer.currentTime = state.lines[0].start || 0;
  videoPlayer.play();
  if (syncTimer) clearInterval(syncTimer);
  syncTimer = setInterval(() => {
    if (videoPlayer.ended) {
      clearInterval(syncTimer);
      return;
    }
    if (videoPlayer.paused) return;
    const t = videoPlayer.currentTime;
    const idx = state.lines.findIndex((l) => t >= l.start && t <= l.end);
    if (idx !== -1) {
      subOverlay.textContent = state.lines[idx].text;
      if (idx !== lastIdx) {
        lastIdx = idx;
        speakText(state.lines[idx].text);
      }
    } else {
      subOverlay.textContent = "";
    }
  }, 250);
});

function renderLines() {
  linesList.innerHTML = "";
  const total = state.lines.reduce((a, b) => a + (Number(b.duration) || 0), 0);
  totalDurationDisplay.textContent = `${total.toFixed(1)}s`;

  state.lines.forEach((l, i) => {
    const div = document.createElement("div");
    div.className = "line-item";
    div.innerHTML = `
      <div class="line-meta">#${i + 1} | ${l.start.toFixed(1)}s → ${l.end.toFixed(1)}s (${l.duration.toFixed(1)}s)</div>
      <div>${l.text}</div>
    `;
    linesList.appendChild(div);
  });
}

postTitle.addEventListener("input", () => {
  state.title = postTitle.value.slice(0, 30);
  titleCount.textContent = state.title.length;
  saveState();
});
postCaption.addEventListener("input", () => {
  state.caption = postCaption.value;
  saveState();
});
postHashtags.addEventListener("input", () => {
  state.hashtags = postHashtags.value;
  saveState();
});

downloadSrtBtn.addEventListener("click", downloadSrt);
quickSrtBtn.addEventListener("click", downloadSrt);

copyAllBtn.addEventListener("click", () => {
  const txt = [
    `Title: ${state.title}`,
    `Caption: ${state.caption}`,
    `Hashtags: ${state.hashtags}`,
    ...state.lines.map((l, i) => `${i + 1}. [${l.start}s-${l.end}s] ${l.text}`)
  ].join("\n");
  navigator.clipboard.writeText(txt);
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

syncUI();
renderLines();
