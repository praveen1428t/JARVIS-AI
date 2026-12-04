
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const messages = $("messages");
  const form = $("chatForm");
  const input = $("promptInput");
  const sendBtn = $("sendBtn");
  const micBtn = $("micBtn");
  const imageInput = $("imageInput");
  const imageName = $("imageName");
  const voiceStatus = $("voiceStatus");
  const settingsBtn = $("settingsBtn");
  const dialog = $("settingsDialog");
  const apiKeyInput = $("apiKey");
  const modelSelect = $("modelSelect");
  const saveBtn = $("saveSettingsBtn");
  const clearBtn = $("clearHistoryBtn");
  const settingsStatus = $("settingsStatus");

  const API_KEY = "jarvis_gemini_api_key";
  const MODEL_KEY = "jarvis_gemini_model";
  const HISTORY_KEY = "jarvis_chat_history";

  let history = [];
  let selectedImage = null;
  let busy = false;
  let recognition = null;

  function loadHistory() {
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(history.slice(-60))
    );
  }

  function addMessage(role, text, save = true) {
    const welcome = messages.querySelector(".welcome-card");
    if (welcome) welcome.remove();

    const article = document.createElement("article");
    article.className =
      "message " +
      (role === "user" ? "user-message" : "assistant-message");

    const heading = document.createElement("div");
    heading.className = "message-role";
    heading.textContent =
      role === "user" ? "YOU" : "J.A.R.V.I.S.";

    const body = document.createElement("div");
    body.className = "message-content";
    body.textContent = text;

    article.append(heading, body);
    messages.appendChild(article);
    messages.scrollTop = messages.scrollHeight;

    if (save) {
      history.push({ role, text });
      saveHistory();
    }

    return body;
  }

  function renderHistory() {
    history.forEach(item => {
      addMessage(item.role, item.text, false);
    });
  }

  function setBusy(value) {
    busy = value;
    sendBtn.disabled = value;
    sendBtn.textContent = value ? "..." : "➤";
  }

  function readImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = () =>
        reject(new Error("Unable to read image."));

      reader.readAsDataURL(file);
    });
  }

  async function sendMessage(text) {
    const prompt = text.trim();

    if (!prompt && !selectedImage) return;
    if (busy) return;

    const apiKey = localStorage.getItem(API_KEY);

    if (!apiKey) {
      settingsStatus.textContent =
        "Please add your Gemini API key.";
      dialog.showModal();
      return;
    }

    const image = selectedImage;

    addMessage("user", prompt || "Describe this image.");

    if (image) {
      addMessage("user", "[Image attached: " + image.name + "]");
    }

    input.value = "";
    selectedImage = null;
    imageInput.value = "";
    imageName.textContent = "";

    setBusy(true);

    const replyBox = addMessage(
      "assistant",
      "Thinking...",
      false
    );

    try {
      const parts = [
        { text: prompt || "Describe this image." }
      ];

      if (image) {
        const dataUrl = await readImage(image);

        parts.push({
          inline_data: {
            mime_type: image.type,
            data: dataUrl.split(",")[1]
          }
        });
      }

      const model =
        localStorage.getItem(MODEL_KEY) ||
        modelSelect.value ||
        "gemini-3.5-flash-lite";

      const url =
        "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(model) +
        ":generateContent?key=" +
        encodeURIComponent(apiKey);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048
          }
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message ||
          "API error: " + response.status
        );
      }

      const answer =
        (result.candidates?.[0]?.content?.parts || [])
          .map(part => part.text || "")
          .join("")
          .trim();

      if (!answer) {
        throw new Error("Gemini returned an empty response.");
      }

      replyBox.textContent = answer;

      history.push({
        role: "assistant",
        text: answer
      });

      saveHistory();
      speak(answer);

    } catch (error) {
      replyBox.textContent =
        "Error: " + error.message;
    } finally {
      setBusy(false);
      input.focus();
    }
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 1;

    speechSynthesis.speak(utterance);
  }

  function startVoice() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      voiceStatus.textContent =
        "Voice input is not supported. Try Chrome.";
      return;
    }

    if (recognition) {
      recognition.stop();
      return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;

    recognition.onstart = () => {
      voiceStatus.textContent = "Listening...";
    };

    recognition.onresult = (event) => {
      input.value = event.results[0][0].transcript;
      input.focus();
    };

    recognition.onerror = (event) => {
      voiceStatus.textContent =
        "Voice error: " + event.error;
    };

    recognition.onend = () => {
      voiceStatus.textContent =
        "Enter to send · Shift + Enter for a new line";
      recognition = null;
    };

    recognition.start();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(input.value);
  });

  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  micBtn.addEventListener("click", startVoice);

  imageInput.addEventListener("change", () => {
    selectedImage = imageInput.files?.[0] || null;
    imageName.textContent =
      selectedImage ? selectedImage.name : "";
  });

  settingsBtn.addEventListener("click", () => {
    apiKeyInput.value =
      localStorage.getItem(API_KEY) || "";

    modelSelect.value =
      localStorage.getItem(MODEL_KEY) ||
      "gemini-2.5-flash";

    settingsStatus.textContent = "";
    dialog.showModal();
  });

  saveBtn.addEventListener("click", () => {
    const key = apiKeyInput.value.trim();

    if (!key) {
      settingsStatus.textContent =
        "Please enter your Gemini API key.";
      return;
    }

    localStorage.setItem(API_KEY, key);
    localStorage.setItem(MODEL_KEY, modelSelect.value);

    settingsStatus.textContent =
      "Settings saved successfully!";
  });

  clearBtn.addEventListener("click", () => {
    if (!confirm("Clear all chat history?")) return;

    history = [];
    localStorage.removeItem(HISTORY_KEY);
    messages.replaceChildren();

    settingsStatus.textContent =
      "Chat history cleared.";
  });

  document.querySelectorAll(".suggestion[data-prompt]")
    .forEach(button => {
      button.addEventListener("click", () => {
        sendMessage(button.dataset.prompt || "");
      });
    });

  history = loadHistory();
  renderHistory();

})();

