const KEYS = {
  groq: "feeling_kk_groq_key",
  assembly: "feeling_kk_assembly_key",
  openrouter: "feeling_kk_openrouter_key",
  gemini: "feeling_kk_gemini_key"
};

let groqKey = localStorage.getItem(KEYS.groq) || "";
let assemblyKey = localStorage.getItem(KEYS.assembly) || "";
let openrouterKey = localStorage.getItem(KEYS.openrouter) || "";
let geminiKey = localStorage.getItem(KEYS.gemini) || "";

let isCancelled = false;
let elapsedTimer = null;
let blurPreviewTimer = null;
let renderedVideoBlob = null;
let generatedLines = [];
let currentNarrationAudio = null;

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
  syncHeaderTitleWithMode();
}

toggleSettingsBtn.addEventListener("click", () => {
  if (settingsView.style.display === "block") openEditorView();
  else openSettingsView();
});
ownKeyTopBtn.addEventListener("click", openSettingsView);
backFromSettingsBtn.addEventListener("click", openEditorView);

// Key Inputs & Badges
const groqKeyInput = document.getElementById("groqKeyInput");
const assemblyKeyInput = document.getElementById("assemblyKeyInput");
const openrouterKeyInput = document.getElementById("openrouterKeyInput");
const geminiKeyInput = document.getElementById("geminiKeyInput");

const groqStatusBadge = document.getElementById("groqStatusBadge");
const aaiStatusBadge = document.getElementById("aaiStatusBadge");
const orStatusBadge = document.getElementById("orStatusBadge");
const gemStatusBadge = document.getElementById("gemStatusBadge");

function refreshKeyUI() {
  groqKeyInput.value = groqKey;
  assemblyKeyInput.value = assemblyKey;
  openrouterKeyInput.value = openrouterKey;
  geminiKeyInput.value = geminiKey;

  groqStatusBadge.textContent = groqKey ? "ထည့်ထားပြီး" : "မထည့်လည်းရ";
  groqStatusBadge.className = groqKey ? "badge badge-ok" : "badge badge-opt";

  aaiStatusBadge.textContent = assemblyKey ? "ထည့်ထားပြီး" : "လိုအပ်သည်";
  aaiStatusBadge.className = assemblyKey ? "badge badge-ok" : "badge badge-warn";

  orStatusBadge.textContent = openrouterKey ? "ထည့်ထားပြီး" : "လိုအပ်သည်";
  orStatusBadge.className = openrouterKey ? "badge badge-ok" : "badge badge-warn";

  gemStatusBadge.textContent = geminiKey ? "ထည့်ထားပြီး" : "မထည့်လည်းရ";
  gemStatusBadge.className = geminiKey ? "badge badge-ok" : "badge badge-opt";
}

// Groq Key Actions
document.getElementById("saveGroqBtn").addEventListener("click", () => {
  groqKey = groqKeyInput.value.trim();
  localStorage.setItem(KEYS.groq, groqKey);
  refreshKeyUI();
  alert("Groq Key သိမ်းပြီးပါပြီ။");
});

document.getElementById("delGroqBtn").addEventListener("click", () => {
  groqKey = "";
  localStorage.removeItem(KEYS.groq);
  refreshKeyUI();
});

document.getElementById("testGroqBtn").addEventListener("click", async () => {
  const k = groqKeyInput.value.trim() || groqKey;
  if (!k) return alert("Groq Key အရင်ထည့်ပါ။");
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${k}` }
    });
    alert(res.ok ? "Groq Key ချိတ်ဆက်မှု မှန်ကန်ပါသည်။" : "Groq Key မှားနေပါသည်။");
  } catch (e) {
    alert("Network စစ်ဆေးပါ။");
  }
});

// AssemblyAI Key Actions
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

// OpenRouter Key Actions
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

// Gemini Key Actions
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
const blurCanvasBg = document.getElementById("blurCanvasBg");
const subOverlay = document.getElementById("subOverlay");

const recapMode = document.getElementById("recapMode");
const ratioSelect = document.getElementById("ratioSelect");
const videoSpeed = document.getElementById("videoSpeed");
const videoSpeedVal = document.getElementById("videoSpeedVal");
const videoZoom = document.getElementById("videoZoom");
const zoomVal = document.getElementById("zoomVal");
const blurToggle = document.getElementById("blurToggle");
const mirrorToggle = document.getElementById("mirrorToggle");

const myanmarVoiceSelect = document.getElementById("myanmarVoiceSelect");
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

function logMsg(msg) {
  detailLog.textContent += `[${new Date().toLocaleTimeString()}] ${msg}\n`;
}

function syncHeaderTitleWithMode() {
  const modeLabel = recapMode.value || "AI Recap";
  headerTitle.textContent = `Feeling KK Recap · ${modeLabel}`;
  if (!postTitle.value.trim()) {
    postTitle.placeholder = `${modeLabel} - Short title`;
  }
}

function drawBlurredPreviewFrame() {
  if (!blurToggle.checked || !videoPlayer.src || videoPlayer.readyState < 2) return;
  const ctx = blurCanvasBg.getContext("2d");
  blurCanvasBg.width = 180;
  blurCanvasBg.height = 320;
  ctx.filter = "blur(10px)";
  ctx.drawImage(videoPlayer, -15, -15, blurCanvasBg.width + 30, blurCanvasBg.height + 30);
}

function updatePreviewTransforms() {
  syncHeaderTitleWithMode();
  stageContainer.className = `stage ${ratioSelect.value}`;
  blurCanvasBg.style.display = blurToggle.checked ? "block" : "none";

  const speed = Number(videoSpeed.value) || 1.0;
  const zoom = Number(videoZoom.value) || 1.0;
  const flip = mirrorToggle.checked ? -1 : 1;

  videoSpeedVal.textContent = `${speed.toFixed(1)}x`;
  zoomVal.textContent = `${Math.round(zoom * 100)}%`;

  videoPlayer.playbackRate = speed;
  const fitScale = blurToggle.checked ? 0.88 * zoom : zoom;
  videoPlayer.style.transform = `scale(${flip * fitScale}, ${fitScale})`;
  drawBlurredPreviewFrame();
}

function updateSubtitlePreview() {
  subOverlay.style.fontSize = `${Number(subFontSize.value) || 20}px`;
  subOverlay.style.color = subColor.value || "#fde047";
  const op = Number(subBoxOpacity.value);
  subOverlay.style.background = op > 0 ? `rgba(0, 0, 0, ${op})` : "transparent";
  subOverlay.className = `sub-overlay ${subPosition.value}`;
}

recapMode.addEventListener("change", updatePreviewTransforms);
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
  progFileName.textContent = `${file.name} · ${recapMode.value}`;
  updatePreviewTransforms();
});

videoPlayer.addEventListener("loadeddata", drawBlurredPreviewFrame);
videoPlayer.addEventListener("seeked", drawBlurredPreviewFrame);
videoPlayer.addEventListener("play", () => {
  clearInterval(blurPreviewTimer);
  blurPreviewTimer = setInterval(drawBlurredPreviewFrame, 200);
});
videoPlayer.addEventListener("pause", () => clearInterval(blurPreviewTimer));

function stopAnyNarration() {
  if (currentNarrationAudio) {
    currentNarrationAudio.pause();
    currentNarrationAudio.currentTime = 0;
    currentNarrationAudio = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function base64ToBytes(base64Data) {
  const binary = atob(base64Data);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function pcm16ToWavBlob(pcmBytes, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBytes.length;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  new Uint8Array(buffer, 44).set(pcmBytes);
  return new Blob([buffer], { type: "audio/wav" });
}

function audioPartToBlob(base64Data, mimeType = "audio/wav") {
  const rawBytes = base64ToBytes(base64Data);
  if (/audio\/pcm|audio\/l16/i.test(mimeType)) {
    const rateMatch = mimeType.match(/rate=(\d+)/i);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    return pcm16ToWavBlob(rawBytes, sampleRate, 1, 16);
  }
  return new Blob([rawBytes], { type: mimeType || "audio/wav" });
}

async function fetchGeminiMyanmarAudioBlob(text, gender = "boy") {
  if (!geminiKey || !text) return null;
  const voiceName = gender === "nila" ? "Kore" : "Puck";
  const styleText =
    gender === "nila"
      ? `Read this Myanmar narration in a clear, natural female storytelling voice:\n${text}`
      : `Read this Myanmar narration in a natural, calm, deep male storytelling voice:\n${text}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(geminiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: styleText }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName }
            }
          }
        }
      })
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini TTS HTTP ${res.status}`);
  }

  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const audioPart = parts.find((p) => p.inlineData && p.inlineData.data);
  if (!audioPart) return null;

  return audioPartToBlob(audioPart.inlineData.data, audioPart.inlineData.mimeType || "audio/wav");
}

function findEdgeMyanmarVoice(voices, gender) {
  const myVoices = voices.filter(
    (v) => (v.lang && v.lang.toLowerCase().startsWith("my")) || /myanmar|burmese/i.test(v.name)
  );
  const pool = myVoices.length > 0 ? myVoices : voices;
  if (!pool.length) return null;

  if (gender === "nila" || gender === "female") {
    return (
      pool.find((v) => /nilar|nila/i.test(v.name)) ||
      pool.find((v) => /female|woman|girl|zira|samantha|aria|jenny/i.test(v.name)) ||
      (myVoices.length > 0 ? myVoices[0] : null)
    );
  }

  return (
    pool.find((v) => /thiha/i.test(v.name)) ||
    pool.find((v) => /male|man|boy|david|mark|daniel|guy|george|arthur/i.test(v.name)) ||
    (myVoices.length > 0 ? myVoices[0] : null)
  );
}

function speakBrowserFallback(text) {
  if (!("speechSynthesis" in window) || !text) return;
  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices() || [];
  const selectedGender = (myanmarVoiceSelect && myanmarVoiceSelect.value) || "boy";
  const isFemale = selectedGender === "nila" || selectedGender === "female";
  const matchedVoice = findEdgeMyanmarVoice(voices, selectedGender);

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "my-MM";
  if (matchedVoice) utterance.voice = matchedVoice;

  const baseRate = Number(voiceRate && voiceRate.value) || 1.0;
  const pitchSlider = Number(voicePitch && voicePitch.value) || 0;
  const isRealEdgeMyanmar = Boolean(matchedVoice && /thiha|nilar|nila/i.test(matchedVoice.name));

  if (isRealEdgeMyanmar) {
    utterance.pitch = Math.max(0.5, Math.min(1.8, 1.0 + pitchSlider * 0.06));
    utterance.rate = Math.max(0.6, Math.min(1.6, baseRate));
  } else if (isFemale) {
    utterance.pitch = Math.max(0.5, Math.min(1.8, 1.18 + pitchSlider * 0.08));
    utterance.rate = Math.max(0.6, Math.min(1.6, baseRate));
  } else {
    const maleOffset = selectedGender === "boy" ? -0.32 : -0.22;
    utterance.pitch = Math.max(0.5, Math.min(1.8, 0.85 + maleOffset + pitchSlider * 0.08));
    utterance.rate = Math.max(0.6, Math.min(1.6, baseRate * 0.96));
  }

  window.speechSynthesis.speak(utterance);
}

async function speakMyanmar(text) {
  if (!text) return;
  stopAnyNarration();

  const selectedGender = (myanmarVoiceSelect && myanmarVoiceSelect.value) || "boy";

  if (geminiKey) {
    try {
      const blob = await fetchGeminiMyanmarAudioBlob(text, selectedGender);
      if (blob) {
        const url = URL.createObjectURL(blob);
        currentNarrationAudio = new Audio(url);
        const baseRate = Number(voiceRate && voiceRate.value) || 1.0;
        currentNarrationAudio.playbackRate = Math.max(0.6, Math.min(1.6, baseRate));
        currentNarrationAudio.onended = () => URL.revokeObjectURL(url);
        await currentNarrationAudio.play();
        logMsg(`Gemini TTS (${selectedGender === "nila" ? "Nila/Kore" : "Thiha/Puck"}) ဖြင့် ဖွင့်နေသည်`);
        return;
      }
    } catch (err) {
      logMsg(`Gemini TTS fallback: ${err.message}`);
    }
  }

  speakBrowserFallback(text);
}

if ("speechSynthesis" in window && typeof window.speechSynthesis.getVoices === "function") {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

testVoiceBtn.addEventListener("click", async () => {
  const vLabel = myanmarVoiceSelect.value === "nila" ? "နီလာ" : "သီဟ (ယောက်ျားလေး)";
  const sample =
    scriptInput.value.trim() ||
    `မင်္ဂလာပါ၊ ဒါကတော့ ${vLabel} အသံနဲ့ စမ်းနားထောင်ကြည့်တာ ဖြစ်ပါတယ်။`;
  await speakMyanmar(sample);
});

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

async function transcribeWithGroq(file) {
  if (!groqKey || !file) return "";
  const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
  if (file.size > 24 * 1024 * 1024) {
    logMsg(`Groq upload အတွက် ဖိုင် (${sizeMB} MB) ကြီးနေသဖြင့် ကျော်သွားပါမည်။`);
    return "";
  }

  logMsg(`Groq Whisper ဖြင့် စာသားပြောင်းနေသည် (${sizeMB} MB)...`);
  const formData = new FormData();
  formData.append("file", file, file.name || "audio.mp4");
  formData.append("model", "whisper-large-v3-turbo");
  if (sourceLang && sourceLang.value) {
    formData.append("language", sourceLang.value);
  }

  const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${groqKey}` },
    body: formData
  });

  if (!res.ok) {
    throw new Error(`Groq HTTP ${res.status}`);
  }

  const data = await res.json();
  return (data && data.text) ? data.text.trim() : "";
}

async function transcribeWithAssemblyAI(file) {
  if (!assemblyKey || !file) return "";

  const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
  logMsg(`AssemblyAI upload စတင်နေသည် (${sizeMB} MB)...`);

  const uploadRes = await fetch("https://api.assemblyai.com/v2/upload", {
    method: "POST",
    headers: { Authorization: assemblyKey },
    body: file
  });

  if (!uploadRes.ok) {
    throw new Error(`AssemblyAI upload HTTP ${uploadRes.status}`);
  }

  const uploadData = await uploadRes.json();
  if (!uploadData.upload_url) {
    throw new Error("AssemblyAI upload_url မရရှိပါ။");
  }

  logMsg("Upload ပြီးပါပြီ။ Transcript job စတင်နေသည်...");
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

  if (!createRes.ok) {
    throw new Error(`AssemblyAI transcript HTTP ${createRes.status}`);
  }

  const job = await createRes.json();
  if (!job.id) {
    throw new Error("AssemblyAI job id မရရှိပါ။");
  }

  for (let i = 1; i <= 75; i++) {
    if (isCancelled) return "";
    await new Promise((r) => setTimeout(r, 2000));

    const pollRes = await fetch(`https://api.assemblyai.com/v2/transcript/${job.id}`, {
      headers: { Authorization: assemblyKey }
    });
    const pollData = await pollRes.json();

    if (i % 3 === 0 || pollData.status === "completed" || pollData.status === "error") {
      logMsg(`AssemblyAI status (#${i}): ${pollData.status}`);
    }

    if (pollData.status === "completed") {
      return pollData.text || "";
    }
    if (pollData.status === "error") {
      throw new Error(pollData.error || "AssemblyAI transcription failed");
    }
  }

  throw new Error("AssemblyAI စောင့်ဆိုင်းချိန် ကျော်လွန်သွားပါသည်။");
}

async function transcribeWithGeminiAudio(file) {
  if (!geminiKey || !file) return "";
  if (file.size > 15 * 1024 * 1024) {
    logMsg("Gemini inline audio အတွက် ဖိုင်ကြီးနေသဖြင့် ကျော်သွားပါမည်။");
    return "";
  }

  logMsg("Gemini ဖြင့် အသံကို နားထောင်ပြီး စာသားပြောင်းနေသည်...");
  const base64Data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || "").split(",")[1] || "");
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { inlineData: { mimeType: file.type || "video/mp4", data: base64Data } },
              { text: "Transcribe all spoken dialogue in this video accurately. Return plain text only." }
            ]
          }
        ]
      })
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini HTTP ${res.status}`);
  }

  const data = await res.json();
  return (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
}

async function transcribeSmart(file) {
  if (!file) return "";

  if (groqKey) {
    try {
      const txt = await transcribeWithGroq(file);
      if (txt) return txt;
    } catch (err) {
      logMsg(`Groq error: ${err.message}`);
    }
  }

  if (assemblyKey) {
    try {
      const txt = await transcribeWithAssemblyAI(file);
      if (txt) return txt;
    } catch (err) {
      logMsg(`AssemblyAI error: ${err.message}`);
    }
  }

  if (geminiKey) {
    try {
      const txt = await transcribeWithGeminiAudio(file);
      if (txt) return txt;
    } catch (err) {
      logMsg(`Gemini transcribe error: ${err.message}`);
    }
  }

  return "";
}

async function recapWithOpenRouter(sourceText) {
  if (!openrouterKey || !sourceText) return [];
  const model = (openrouterModel.value || "openrouter/free").trim();
  const mode = recapMode.value || "AI Recap";

  const styleGuide =
    mode === "AI Story Recap"
      ? "Write it like a gripping story recap in natural Myanmar with dramatic flow, emotional hook, and clear plot progression."
      : mode === "Pro AI Recap"
      ? "Write a sharp, high-retention movie recap narration in natural Myanmar with strong pacing."
      : mode === "Subtitle Mode"
      ? "Translate and clean up the spoken dialogue into concise Myanmar subtitle lines."
      : "Convert this transcript into a concise Myanmar movie recap narration script.";

  const prompt = `${styleGuide}
Every single item MUST be written in Myanmar (Burmese script).
Return ONLY a JSON array of Myanmar subtitle strings:
["စာကြောင်း ၁", "စာကြောင်း ၂"]

Transcript:
${sourceText}`;

  logMsg(`OpenRouter (${model}) ဖြင့် ${mode} script ထုတ်နေသည်...`);
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${openrouterKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }] })
  });

  if (!res.ok) {
    throw new Error(`OpenRouter HTTP ${res.status}`);
  }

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

function wrapCanvasText(ctx, text, maxWidth) {
  const chars = Array.from(String(text || ""));
  const lines = [];
  let current = "";

  for (const ch of chars) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current.trim());
      current = ch === " " ? "" : ch;
    } else {
      current = test;
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines.length ? lines : [String(text || "")];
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

function getEffectiveTitle() {
  const raw = (postTitle.value || "").trim() || "Feeling-KK-Recap";
  const modeTag = recapMode.value.replace(/\s+/g, "-");
  return `${raw}-${modeTag}`.replace(/\s+/g, "-");
}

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
  progFileName.textContent = `${videoFileInput.files[0]?.name || "video"} · ${recapMode.value}`;

  const startTime = Date.now();
  elapsedTimer = setInterval(() => {
    const sec = Math.floor((Date.now() - startTime) / 1000);
    elapsedTimeEl.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  }, 500);

  try {
    const speed = Number(videoSpeed.value) || 1.0;
    const rawDur = videoPlayer.duration && isFinite(videoPlayer.duration) ? videoPlayer.duration : 15;
    const effectiveDur = rawDur / speed;

    setStepState(0, 10, "Upload & Audio ပြင်ဆင်ခြင်း");
    logMsg(`Mode: ${recapMode.value}, Duration: ${rawDur.toFixed(1)}s, Speed: ${speed}x, Blur: ${blurToggle.checked}`);
    if (isCancelled) return;

    setStepState(1, 30, "AI စာသားပြောင်း (Groq / AssemblyAI / Gemini)");
    let rawTranscript = scriptInput.value.trim();
    const file = videoFileInput.files[0];
    if (!rawTranscript && file) {
      rawTranscript = await transcribeSmart(file);
      if (rawTranscript) {
        scriptInput.value = rawTranscript;
        logMsg(`Transcript ရရှိပါပြီ (${rawTranscript.length} chars)။`);
      } else {
        logMsg("Transcript မရရှိပါ — Script box ထဲ ကိုယ်တိုင်စာသားထည့်ပြီး ပြန်ထုတ်နိုင်ပါသည်။");
      }
    }
    if (isCancelled) return;

    setStepState(2, 52, "OpenRouter မြန်မာ Recap ဘာသာပြန်");
    let finalLines = [];
    if (openrouterKey && rawTranscript) {
      try {
        finalLines = await recapWithOpenRouter(rawTranscript);
        if (finalLines.length) {
          logMsg(`OpenRouter မှ စာကြောင်း ${finalLines.length} ကြောင်း ရရှိပါပြီ။`);
        }
      } catch (orErr) {
        logMsg(`OpenRouter error: ${orErr.message}`);
      }
    } else if (!openrouterKey) {
      logMsg("OpenRouter Key မထည့်ထားပါ။");
    }

    if (!finalLines.length && rawTranscript) {
      finalLines = rawTranscript.split(/\r?\n|(?<=[.!?။])\s+/).map((s) => s.trim()).filter(Boolean);
    }
    if (!finalLines.length) {
      const count = Math.max(2, Math.ceil(effectiveDur / 6));
      for (let i = 0; i < count; i++) {
        finalLines.push(`ဗီဒီယို အပိုင်း (${i + 1}) - Script ထည့်ပြီး ပြန်ထုတ်ပါ။`);
      }
    }
    if (isCancelled) return;

    setStepState(3, 70, "Timeline + Caption Sync");
    const totalChars = Math.max(1, finalLines.join(" ").length);
    let cursor = 0;
    generatedLines = finalLines.map((txt, idx) => {
      const dur = Math.max(1.5, Number((effectiveDur * (txt.length / totalChars)).toFixed(2)));
      const start = Number(cursor.toFixed(2));
      const end = idx === finalLines.length - 1 ? Number(effectiveDur.toFixed(2)) : Number(Math.min(effectiveDur, start + dur).toFixed(2));
      cursor = Math.max(start + 1, end);
      return { start, end: cursor, text: txt, audioBlob: null };
    });
    scriptInput.value = generatedLines.map((l) => l.text).join("\n");
    logMsg(`Line ${generatedLines.length} ကြောင်း Timeline ချိန်ညှိပြီးပါပြီ။`);

    if (geminiKey) {
      logMsg("မြန်မာ Narration အသံဖိုင်များ ပြင်ဆင်နေသည်...");
      const gender = (myanmarVoiceSelect && myanmarVoiceSelect.value) || "boy";
      for (let i = 0; i < generatedLines.length; i++) {
        if (isCancelled) return;
        try {
          generatedLines[i].audioBlob = await fetchGeminiMyanmarAudioBlob(generatedLines[i].text, gender);
        } catch (ttsErr) {
          logMsg(`Line ${i + 1} TTS ကျော်သွားသည်: ${ttsErr.message}`);
        }
      }
    } else {
      logMsg("Gemini Key မရှိသဖြင့် ဗီဒီယိုထဲ မြန်မာ TTS အသံ မထည့်နိုင်ပါ (မူရင်း ဗီဒီယိုအသံသာ ပါဝင်မည်)။");
    }

    setStepState(4, 78, "ဗီဒီယို Render");
    logMsg("Render စတင်နေပါသည် (ဗီဒီယိုအရှည်အလိုက် အချိန်ယူနိုင်ပါသည်)...");
    renderedVideoBlob = await renderRecapVideo(effectiveDur, speed);
    if (isCancelled) return;

    setStepState(5, 100, "ပြီးဆုံးပါပြီ!");
    logMsg("Recap Video Render ပြီးဆုံးပါပြီ။");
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
    let width = 540;
    let height = 960;
    if (ratioSelect.value === "ratio-16-9") { width = 960; height = 540; }
    else if (ratioSelect.value === "ratio-1-1") { width = 540; height = 540; }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { alpha: false });

    const canvasStream = canvas.captureStream(20);
    const tracks = [...canvasStream.getVideoTracks()];

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;
    let destNode = null;
    const scheduledAudios = [];

    if (AudioCtx) {
      try {
        audioCtx = new AudioCtx();
        destNode = audioCtx.createMediaStreamDestination();
        if (destNode.stream.getAudioTracks().length > 0) {
          tracks.push(...destNode.stream.getAudioTracks());
        }

        // Original video audio if available
        try {
          const vStream = videoPlayer.captureStream ? videoPlayer.captureStream() : null;
          if (vStream && vStream.getAudioTracks().length > 0) {
            const origSource = audioCtx.createMediaStreamSource(new MediaStream(vStream.getAudioTracks()));
            const origGain = audioCtx.createGain();
            origGain.gain.value = 0.25; // lower original volume slightly under Myanmar narration
            origSource.connect(origGain).connect(destNode);
          }
        } catch (e) {}

        // Decode generated Myanmar narration clips
        for (const line of generatedLines) {
          if (line.audioBlob) {
            const arrBuf = await line.audioBlob.arrayBuffer();
            const decodedBuf = await audioCtx.decodeAudioData(arrBuf);
            scheduledAudios.push({
              start: line.start,
              buffer: decodedBuf,
              played: false
            });
          }
        }
      } catch (e) {}
    }

    const combinedStream = new MediaStream(tracks);
    const recorder = new MediaRecorder(combinedStream, {
      mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
        ? "video/webm;codecs=vp8"
        : "video/webm",
      videoBitsPerSecond: 1500000
    });

    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    recorder.onstop = () => {
      if (audioCtx && audioCtx.state !== "closed") {
        audioCtx.close().catch(() => {});
      }
      resolve(new Blob(chunks, { type: "video/webm" }));
    };

    videoPlayer.pause();
    videoPlayer.currentTime = 0;
    videoPlayer.playbackRate = speed;

    let finished = false;
    const finishRender = () => {
      if (finished) return;
      finished = true;
      videoPlayer.pause();
      if (recorder.state !== "inactive") recorder.stop();
    };

    if (audioCtx && audioCtx.state === "suspended") {
      await audioCtx.resume().catch(() => {});
    }

    recorder.start(500);
    await videoPlayer.play();

    function draw() {
      if (isCancelled || finished) {
        finishRender();
        return;
      }

      const currentElapsed = videoPlayer.currentTime / speed;
      const pct = Math.min(99, Math.round(78 + (currentElapsed / effectiveDur) * 21));
      progPercent.textContent = `${pct}%`;
      progressFill.style.width = `${pct}%`;

      if (audioCtx && destNode && scheduledAudios.length > 0) {
        for (const item of scheduledAudios) {
          if (!item.played && currentElapsed >= item.start) {
            item.played = true;
            const src = audioCtx.createBufferSource();
            src.buffer = item.buffer;
            src.playbackRate.value = Math.max(0.6, Math.min(1.6, Number(voiceRate && voiceRate.value) || 1.0));
            src.connect(destNode);
            src.start(0);
          }
        }
      }

      const vw = videoPlayer.videoWidth || width;
      const vh = videoPlayer.videoHeight || height;

      ctx.save();
      if (blurToggle.checked) {
        ctx.filter = "blur(18px) brightness(0.7)";
        const bgScale = Math.max(width / vw, height / vh) * 1.15;
        const bgW = vw * bgScale;
        const bgH = vh * bgScale;
        ctx.drawImage(videoPlayer, (width - bgW) / 2, (height - bgH) / 2, bgW, bgH);
      } else {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();

      const zoom = Number(videoZoom.value) || 1.0;
      const fitFactor = blurToggle.checked ? 0.88 : 1.0;
      const scale = Math.min(width / vw, height / vh) * zoom * fitFactor;
      const drawW = vw * scale;
      const drawH = vh * scale;

      ctx.save();
      ctx.translate(width / 2, height / 2);
      if (mirrorToggle.checked) ctx.scale(-1, 1);
      ctx.drawImage(videoPlayer, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      const activeLine = generatedLines.find((l) => currentElapsed >= l.start && currentElapsed <= l.end);
      if (activeLine && activeLine.text) {
        const fSize = Math.round((Number(subFontSize.value) || 20) * 1.25);
        const lineHeight = Math.round(fSize * 1.3);
        ctx.font = `bold ${fSize}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const wrapped = wrapCanvasText(ctx, activeLine.text, width - 64);
        const boxH = wrapped.length * lineHeight + 16;

        let centerY = height * 0.82;
        if (subPosition.value === "pos-center") centerY = height * 0.5;
        if (subPosition.value === "pos-top") centerY = height * 0.16;

        const op = Number(subBoxOpacity.value);
        if (op > 0) {
          ctx.fillStyle = `rgba(0, 0, 0, ${op})`;
          ctx.fillRect(24, centerY - boxH / 2, width - 48, boxH);
        }

        ctx.fillStyle = subColor.value || "#fde047";
        const startY = centerY - ((wrapped.length - 1) * lineHeight) / 2;
        wrapped.forEach((lineText, idx) => {
          ctx.fillText(lineText, width / 2, startY + idx * lineHeight);
        });
      }

      if (videoPlayer.ended || currentElapsed >= effectiveDur) {
        finishRender();
        return;
      }

      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  });
}

downloadVideoResultBtn.addEventListener("click", () => {
  if (!renderedVideoBlob) return;
  const url = URL.createObjectURL(renderedVideoBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${getEffectiveTitle()}.webm`;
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
  a.download = `${getEffectiveTitle()}.srt`;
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
