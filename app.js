const KEYS = {
  assembly: "feeling_kk_assembly_key",
  openrouter: "feeling_kk_openrouter_key",
  gemini: "feeling_kk_gemini_key"
};

let assemblyKey = localStorage.getItem(KEYS.assembly) || "";
let openrouterKey = localStorage.getItem(KEYS.openrouter) || "";
let geminiKey = localStorage.getItem(KEYS.gemini) || "";

let isCancelled = false;
let elapsedTimer = null;
let renderedVideoBlob = null;
let generatedLines = [];

// Views & Navigation
const toggleSettingsBtn = document.getElementById("toggleSettingsBtn");
const headerTitle = document.getElementById("headerTitle");
const ownKeyTopBtn = document.getElementById("ownKeyTopBtn");
const settingsView = document.getElementById("settingsView");
const editorView = document.getElementById("editorView");
const progressView = document.getElementById("progressView");
const backFromSettingsBtn = document.getElementById("backFromSettingsBtn");

function openSettingsView() {
  settingsView.style.display = "block";
  editorView.style.display = "none";
  progressView.style.display = "none";
  headerTitle.textContent = "Settings";
}

function openEditorView() {
  settingsView.style.display = "none";
  progressView.style.display = "none";
  editorView.style.display = "block";
  headerTitle.textContent = "Feeling KK Recap";
}

toggleSettingsBtn.addEventListener("click", () => {
  if (settingsView.style.display === "block") openEditorView();
  else openSettingsView();
});
ownKeyTopBtn.addEventListener("click", openSettingsView);
backFromSettingsBtn.addEventListener("click", openEditorView);

// Key Inputs & Badges
const assemblyKeyInput = document.getElementById("assemblyKeyInput");
const openrouterKeyInput = document.getElementById("openrouterKeyInput");
const geminiKeyInput = document.getElementById("geminiKeyInput");

const aaiStatusBadge = document.getElementById("aaiStatusBadge");
const orStatusBadge = document.getElementById("orStatusBadge");
const gemStatusBadge = document.getElementById("gemStatusBadge");

function refreshKeyUI() {
  assemblyKeyInput.value = assemblyKey;
  openrouterKeyInput.value = openrouterKey;
  geminiKeyInput.value = geminiKey;

  if (assemblyKey) {
    aaiStatusBadge.textContent = "ထည့်ထားပြီး";
    aaiStatusBadge.className = "badge badge-ok";
  } else {
    aaiStatusBadge.textContent = "လိုအပ်သည်";
    aaiStatusBadge.className = "badge badge-warn";
  }

  if (openrouterKey) {
    orStatusBadge.textContent = "ထည့်ထားပြီး";
    orStatusBadge.className = "badge badge-ok";
  } else {
    orStatusBadge.textContent = "လိုအပ်သည်";
    orStatusBadge.className = "badge badge-warn";
  }

  if (geminiKey) {
    gemStatusBadge.textContent = "ထည့်ထားပြီး";
    gemStatusBadge.className = "badge badge-ok";
  } else {
    gemStatusBadge.textContent = "မထည့်လည်းရ";
    gemStatusBadge.className = "badge badge-opt";
  }
}

document.getElementById("saveAssemblyBtn").addEventListener("click", () => {
  assemblyKey = assemblyKeyInput.value.trim();
  localStorage.setItem(KEYS.assembly, assemblyKey);
  refreshKeyUI();
  alert("AssemblyAI Key သိမ်းပြီးပါပြီ။");
});

document.getElementById("delAssemblyBtn").addEventListener("click", () => {
  assemblyKey = "";
  localStorage.removeItem(KEYS.assembly);
  refreshKeyUI();
});

document.getElementById("testAssemblyBtn").addEventListener("click", async () => {
  const k = assemblyKeyInput.value.trim() || assemblyKey;
  if (!k) return alert("AssemblyAI Key အရင်ထည့်ပါ။");
  try {
    const res = await fetch("https://api.assemblyai.com/v2/transcript", {
      method: "GET",
      headers: { Authorization: k }
    });
    alert(res.status === 401 ? "AssemblyAI Key မှားနေပါသည်။" : "AssemblyAI Key ချိတ်ဆက်မှု မှန်ကန်ပါသည်။");
  } catch (e) {
    alert("Network စစ်ဆေးပါ။");
  }
});

document.getElementById("saveOpenrouterBtn").addEventListener("click", () => {
  openrouterKey = openrouterKeyInput.value.trim();
  localStorage.setItem(KEYS.openrouter, openrouterKey);
  refreshKeyUI();
  alert("OpenRouter Key သိမ်းပြီးပါပြီ။");
});

document.getElementById("delOpenrouterBtn").addEventListener("click", () => {
  openrouterKey = "";
  localStorage.removeItem(KEYS.openrouter);
  refreshKeyUI();
});

document.getElementById("testOpenrouterBtn").addEventListener("click", async () => {
  const k = openrouterKeyInput.value.trim() || openrouterKey;
  if (!k) return alert("OpenRouter Key အရင်ထည့်ပါ။");
  try {
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      headers: { Authorization: `Bearer ${k}` }
    });
    alert(res.ok ? "OpenRouter Key မှန်ကန်ပါသည်။" : "OpenRouter Key စစ်ဆေးပါ။");
  } catch (e) {
    alert("Network စစ်ဆေးပါ။");
  }
});

document.getElementById("saveGeminiBtn").addEventListener("click", () => {
  geminiKey = geminiKeyInput.value.trim();
  localStorage.setItem(KEYS.gemini, geminiKey);
  refreshKeyUI();
  alert("Gemini Key သိမ်းပြီးပါပြီ။");
});

document.getElementById("delGeminiBtn").addEventListener("click", () => {
  geminiKey = "";
  localStorage.removeItem(KEYS.gemini);
  refreshKeyUI();
});

document.getElementById("testGeminiBtn").addEventListener("click", async () => {
  const k = geminiKeyInput.value.trim() || geminiKey;
  if (!k) return alert("Gemini Key အရင်ထည့်ပါ။");
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(k)}`);
    alert(res.ok ? "Gemini Key မှန်ကန်ပါသည်။" : "Gemini Key စစ်ဆေးပါ။");
  } catch (e) {
    alert("Network စစ်ဆေးပါ။");
  }
});

// Tabs
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// Editor Elements
const videoFileInput = document.getElementById("videoFileInput");
const videoPlayer = document.getElementById("videoPlayer");
const stageContainer = document.getElementById("stageContainer");
const blurBg = document.getElementById("blurBg");
const subOverlay = document.getElementById("subOverlay");

const ratioSelect = document.getElementById("ratioSelect");
const videoSpeed = document.getElementById("videoSpeed");
const videoSpeedVal = document.getElementById("videoSpeedVal");
const videoZoom = document.getElementById("videoZoom");
const zoomVal = document.getElementById("zoomVal");
const blurToggle = document.getElementById("blurToggle");
const mirrorToggle = document.getElementById("mirrorToggle");

const sourceLang = document.getElementById("sourceLang");
const openrouterModel = document.getElementById("openrouterModel");
const voiceRate = document.getElementById("voiceRate");
const voiceRateVal = document.getElementById("voiceRateVal");
const voicePitch = document.getElementById("voicePitch");
const voicePitchVal = document.getElementById("voicePitchVal");
const scriptInput = document.getElementById("scriptInput");
const testVoiceBtn = document.getElementById("testVoiceBtn");

const subFontSize = document.getElementById("subFontSize");
const subColor = document.getElementById("subColor");
const subBoxOpacity = document.getElementById("subBoxOpacity");
const subPosition = document.getElementById("subPosition");

const postTitle = document.getElementById("postTitle");
const postCaption = document.getElementById("postCaption");
const postHashtags = document.getElementById("postHashtags");

const oneClickStartBtn = document.getElementById("oneClickStartBtn");
const cancelProcessBtn = document.getElementById("cancelProcessBtn");
const backToEditorBtn = document.getElementById("backToEditorBtn");
const downloadVideoResultBtn = document.getElementById("downloadVideoResultBtn");
const downloadSrtResultBtn = document.getElementById("downloadSrtResultBtn");

const progCurrentTitle = document.getElementById("progCurrentTitle");
const progFileName = document.getElementById("progFileName");
const progPercent = document.getElementById("progPercent");
const progressFill = document.getElementById("progressFill");
const elapsedTimeEl = document.getElementById("elapsedTime");
const detailLog = document.getElementById("detailLog");
const resultActions = document.getElementById("resultActions");

function updatePreviewTransforms() {
  stageContainer.className = `stage ${ratioSelect.value}`;
  blurBg.style.display = blurToggle.checked ? "block" : "none";
  const speed = Number(videoSpeed.value) || 1.0;
  const zoom = Number(videoZoom.value) || 1.0;
  const flip = mirrorToggle.checked ? -1 : 1;
  videoSpeedVal.textContent = `${speed.toFixed(1)}x`;
  zoomVal.textContent = `${Math.round(zoom * 100)}%`;
  videoPlayer.playbackRate = speed;
  videoPlayer.style.transform = `scale(${flip * zoom}, ${zoom})`;
}

function updateSubtitlePreview() {
  subOverlay.style.fontSize = `${Number(subFontSize.value) || 20}px`;
  subOverlay.style.color = subColor.value || "#fde047";
  const op = Number(subBoxOpacity.value);
  subOverlay.style.background = op > 0 ? `rgba(0, 0, 0, ${op})` : "transparent";
  subOverlay.className = `sub-overlay ${subPosition.value}`;
}

ratioSelect.addEventListener("change", updatePreviewTransforms);
videoSpeed.addEventListener("input", updatePreviewTransforms);
videoZoom.addEventListener("input", updatePreviewTransforms);
blurToggle.addEventListener("change", updatePreviewTransforms);
mirrorToggle.addEventListener("change", updatePreviewTransforms);

subFontSize.addEventListener("input", updateSubtitlePreview);
subColor.addEventListener("input", updateSubtitlePreview);
subBoxOpacity.addEventListener("change", updateSubtitlePreview);
subPosition.addEventListener("change", updateSubtitlePreview);

voiceRate.addEventListener("input", () => (voiceRateVal.textContent = `${Number(voiceRate.value).toFixed(2)}x`));
voicePitch.addEventListener("input", () => (voicePitchVal.textContent = voicePitch.value));

videoFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  videoPlayer.src = URL.createObjectURL(file);
  progFileName.textContent = `${file.name} · Recap Pipeline`;
  updatePreviewTransforms();
});

function speakMyanmar(text) {
  if (!("speechSynthesis" in window) || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "my-MM";
  u.rate = Number(voiceRate.value) || 1.0;
  const pitchShift = Number(voicePitch.value) || 0;
  u.pitch = Math.max(0.5, Math.min(1.8, 1.0 + pitchShift * 0.08));
  window.speechSynthesis.speak(u);
}

testVoiceBtn.addEventListener("click", () => {
  speakMyanmar(scriptInput.value.trim() || "မင်္ဂလာပါ၊ ဇာတ်ကားအကျဉ်းချုပ်ကို စတင်ကြည့်ရှုလိုက်ရအောင်။");
});

function logMsg(msg) {
  detailLog.textContent += `[${new Date().toLocaleTimeString()}] ${msg}\n`;
}

function setStepState(stepIdx, percent, titleText) {
  progPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  progCurrentTitle.textContent = titleText;
  document.querySelectorAll("#stepList li").forEach((li) => {
    const idx = Number(li.dataset.step);
    li.classList.remove("active", "done");
    if (idx < stepIdx) li.classList.add("done");
    if (idx === stepIdx) li.classList.add("active");
  });
}

// 1. AssemblyAI Transcribe
async function transcribeWithAssemblyAI(file) {
  if (!assemblyKey || !file) return "";
  logMsg("AssemblyAI သို့ Video/Audio ဖိုင် upload တင်နေသည်...");
  const uploadRes = await fetch("https://api.assemblyai.com/v2/upload", {
    method: "POST",
    headers: { Authorization: assemblyKey },
    body: file
  });
  const uploadData = await uploadRes.json();
  if (!uploadData.upload_url) {
    throw new Error("AssemblyAI upload မအောင်မြင်ပါ။");
  }

  logMsg("စကားပြောကို စာသားအဖြစ် ပြောင်းနေသည်...");
  const createRes = await fetch("https://api.assemblyai.com/v2/transcript", {
    method: "POST",
    headers: {
      Authorization: assemblyKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      audio_url: uploadData.upload_url,
      language_code: sourceLang.value
    })
  });
  const transcriptJob = await createRes.json();
  const jobId = transcriptJob.id;

  for (let i = 0; i < 40; i++) {
    if (isCancelled) return "";
    await new Promise((r) => setTimeout(r, 2500));
    const pollRes = await fetch(`https://api.assemblyai.com/v2/transcript/${jobId}`, {
      headers: { Authorization: assemblyKey }
    });
    const pollData = await pollRes.json();
    if (pollData.status === "completed") {
      return pollData.text || "";
    }
    if (pollData.status === "error") {
      throw new Error(pollData.error || "AssemblyAI error");
    }
  }
  return "";
}

// 2. OpenRouter Myanmar Recap Script
async function recapWithOpenRouter(sourceText) {
  if (!openrouterKey || !sourceText) return [];
  const model = (openrouterModel.value || "openrouter/free").trim();
  const prompt = `Convert this transcript into an engaging Myanmar movie recap narration script.
Return ONLY a JSON array of Myanmar strings, one short subtitle line per item:
["စာကြောင်း ၁", "စာကြောင်း ၂"]

Transcript:
${sourceText}`;

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openrouterKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }]
    })
  });
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content || "";
  const cleaned = content.replace(/```json|```/gi, "").trim();

  try {
    const arr = JSON.parse(cleaned);
    if (Array.isArray(arr)) return arr.map((x) => String(x).trim()).filter(Boolean);
  } catch (e) {}

  return cleaned
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*\d.)]+\s*/, "").trim())
    .filter(Boolean);
}

// 3. Optional Gemini Meta (Title / Caption / Hashtag)
async function generateMetaWithGemini(lines) {
  if (!geminiKey || !lines.length) return;
  try {
    const prompt = `Based on this Myanmar recap script, give Title (max 30 chars, no emoji), Caption (1 line + 1 emoji), and 5 hashtags (no #fyp).
Script: ${lines.join(" ")}`;
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    const data = await res.json();
    const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (txt && !postCaption.value) {
      postCaption.value = txt.split("\n")[0].slice(0, 90);
    }
  } catch (e) {}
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

// ONE-CLICK START
oneClickStartBtn.addEventListener("click", async () => {
  if (!videoPlayer.src) {
    alert("အရင် Video ဖိုင်တစ်ခု ရွေးချယ်ပါ။");
    return;
  }

  isCancelled = false;
  renderedVideoBlob = null;
  detailLog.textContent = "";
  resultActions.style.display = "none";
  cancelProcessBtn.style.display = "block";

  editorView.style.display = "none";
  progressView.style.display = "block";

  const startTime = Date.now();
  elapsedTimer = setInterval(() => {
    const sec = Math.floor((Date.now() - startTime) / 1000);
    elapsedTimeEl.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  }, 500);

  try {
    const speed = Number(videoSpeed.value) || 1.0;
    const rawDur = videoPlayer.duration && isFinite(videoPlayer.duration) ? videoPlayer.duration : 15;
    const effectiveDur = rawDur / speed;

    // Step 0
    setStepState(0, 12, "Upload & Audio ပြင်ဆင်ခြင်း");
    const file = videoFileInput.files[0];
    logMsg(`Video duration: ${rawDur.toFixed(1)}s, Speed: ${speed}x`);
    if (isCancelled) return;

    // Step 1: AssemblyAI
    setStepState(1, 32, "AssemblyAI စာသားပြောင်း");
    let rawTranscript = scriptInput.value.trim();
    if (!rawTranscript && assemblyKey && file) {
      rawTranscript = await transcribeWithAssemblyAI(file);
      if (rawTranscript) {
        scriptInput.value = rawTranscript;
        logMsg("AssemblyAI မှ စာသားရရှိပါပြီ။");
      }
    }
    if (isCancelled) return;

    // Step 2: OpenRouter Recap Translation
    setStepState(2, 55, "OpenRouter မြန်မာ Recap ဘာသာပြန်");
    let finalLines = [];
    if (openrouterKey && rawTranscript) {
      logMsg(`OpenRouter (${openrouterModel.value}) ဖြင့် မြန်မာ Recap Script ထုတ်နေသည်...`);
      finalLines = await recapWithOpenRouter(rawTranscript);
    }
    if (!finalLines.length && rawTranscript) {
      finalLines = rawTranscript.split(/\r?\n|(?<=[.!?။])\s+/).map((s) => s.trim()).filter(Boolean);
    }
    if (!finalLines.length) {
      const count = Math.max(2, Math.ceil(effectiveDur / 6));
      for (let i = 0; i < count; i++) {
        finalLines.push(`Scene ${i + 1} ဇာတ်လမ်းအကျဉ်းချုပ်။`);
      }
    }
    await generateMetaWithGemini(finalLines);
    if (isCancelled) return;

    // Step 3: Timeline Sync
    setStepState(3, 75, "Timeline + Caption Sync");
    const totalChars = Math.max(1, finalLines.join(" ").length);
    let cursor = 0;
    generatedLines = finalLines.map((txt, idx) => {
      const dur = Math.max(1.5, Number((effectiveDur * (txt.length / totalChars)).toFixed(2)));
      const start = Number(cursor.toFixed(2));
      const end = idx === finalLines.length - 1 ? Number(effectiveDur.toFixed(2)) : Number(Math.min(effectiveDur, start + dur).toFixed(2));
      cursor = Math.max(start + 1, end);
      return { start, end: cursor, text: txt };
    });
    logMsg(`Subtitle line ${generatedLines.length} ကြောင်း Timeline ညှိပြီးပါပြီ။`);

    // Step 4: Render Video
    setStepState(4, 85, "ဗီဒီယို Render");
    renderedVideoBlob = await renderRecapVideo(effectiveDur, speed);
    if (isCancelled) return;

    setStepState(5, 100, "ပြီးဆုံးပါပြီ!");
    logMsg("Recap Video ပြီးဆုံးပါပြီ။ ဒေါင်းလုဒ်ဆွဲနိုင်ပါပြီ။");
    clearInterval(elapsedTimer);
    cancelProcessBtn.style.display = "none";
    resultActions.style.display = "block";
  } catch (err) {
    clearInterval(elapsedTimer);
    logMsg(`Error: ${err.message}`);
  }
});

function renderRecapVideo(effectiveDur, speed) {
  return new Promise(async (resolve) => {
    let width = 720;
    let height = 1280;
    if (ratioSelect.value === "ratio-16-9") { width = 1280; height = 720; }
    else if (ratioSelect.value === "ratio-1-1") { width = 720; height = 720; }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    const canvasStream = canvas.captureStream(30);
    let combinedStream = canvasStream;
    try {
      const vStream = videoPlayer.captureStream ? videoPlayer.captureStream() : null;
      if (vStream && vStream.getAudioTracks().length > 0) {
        combinedStream = new MediaStream([...canvasStream.getVideoTracks(), ...vStream.getAudioTracks()]);
      }
    } catch (e) {}

    const recorder = new MediaRecorder(combinedStream, { mimeType: "video/webm" });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));

    videoPlayer.pause();
    videoPlayer.currentTime = 0;
    videoPlayer.playbackRate = speed;

    let lastSpoken = -1;
    recorder.start();
    await videoPlayer.play();

    function draw() {
      if (isCancelled) {
        videoPlayer.pause();
        recorder.stop();
        return;
      }

      const currentElapsed = videoPlayer.currentTime / speed;
      const pct = Math.min(99, Math.round(85 + (currentElapsed / effectiveDur) * 14));
      progPercent.textContent = `${pct}%`;
      progressFill.style.width = `${pct}%`;

      ctx.fillStyle = blurToggle.checked ? "#1e293b" : "#000000";
      ctx.fillRect(0, 0, width, height);

      const vw = videoPlayer.videoWidth || width;
      const vh = videoPlayer.videoHeight || height;
      const zoom = Number(videoZoom.value) || 1.0;
      const scale = Math.min(width / vw, height / vh) * zoom;
      const drawW = vw * scale;
      const drawH = vh * scale;

      ctx.save();
      ctx.translate(width / 2, height / 2);
      if (mirrorToggle.checked) ctx.scale(-1, 1);
      ctx.drawImage(videoPlayer, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      const activeIdx = generatedLines.findIndex((l) => currentElapsed >= l.start && currentElapsed <= l.end);
      if (activeIdx !== -1) {
        const lineObj = generatedLines[activeIdx];
        if (activeIdx !== lastSpoken) {
          lastSpoken = activeIdx;
          speakMyanmar(lineObj.text);
        }

        const fSize = Math.round((Number(subFontSize.value) || 20) * 1.6);
        ctx.font = `bold ${fSize}px sans-serif`;
        ctx.textAlign = "center";

        let yPos = height * 0.82;
        if (subPosition.value === "pos-center") yPos = height * 0.5;
        if (subPosition.value === "pos-top") yPos = height * 0.14;

        const op = Number(subBoxOpacity.value);
        if (op > 0) {
          ctx.fillStyle = `rgba(0, 0, 0, ${op})`;
          ctx.fillRect(30, yPos - fSize, width - 60, fSize + 24);
        }

        ctx.fillStyle = subColor.value || "#fde047";
        ctx.fillText(lineObj.text, width / 2, yPos);
      }

      if (videoPlayer.ended || currentElapsed >= effectiveDur) {
        videoPlayer.pause();
        recorder.stop();
        return;
      }

      requestAnimationFrame(draw);
    }

    draw();
  });
}

downloadVideoResultBtn.addEventListener("click", () => {
  if (!renderedVideoBlob) return;
  const url = URL.createObjectURL(renderedVideoBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(postTitle.value || "feeling-kk-recap").replace(/\s+/g, "-")}.webm`;
  a.click();
  URL.revokeObjectURL(url);
});

downloadSrtResultBtn.addEventListener("click", () => {
  if (!generatedLines.length) return;
  const srt = generatedLines
    .map((l, i) => `${i + 1}\n${formatSrtTime(l.start)} --> ${formatSrtTime(l.end)}\n${l.text}\n`)
    .join("\n");
  const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(postTitle.value || "feeling-kk-recap").replace(/\s+/g, "-")}.srt`;
  a.click();
  URL.revokeObjectURL(url);
});

cancelProcessBtn.addEventListener("click", () => {
  isCancelled = true;
  clearInterval(elapsedTimer);
  videoPlayer.pause();
  openEditorView();
});

backToEditorBtn.addEventListener("click", openEditorView);

refreshKeyUI();
updatePreviewTransforms();
updateSubtitlePreview();
