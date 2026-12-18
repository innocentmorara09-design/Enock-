const countdownLabel = document.getElementById("countdownLabel");
const countdownUnits = document.getElementById("countdownUnits");
const countdownDays = document.getElementById("countdownDays");
const countdownHours = document.getElementById("countdownHours");
const countdownMinutes = document.getElementById("countdownMinutes");
const countdownSeconds = document.getElementById("countdownSeconds");
const touchIntro = document.getElementById("touchIntro");
const startGreeting = document.getElementById("startGreeting");
const pageContent = document.getElementById("pageContent");
const nameDock = document.getElementById("nameDock");
const nameForm = document.getElementById("nameForm");
const senderInput = document.getElementById("senderName");
const recipientGreeting = document.getElementById("recipientGreeting");
const wishButton = document.getElementById("wishButton");
const socialShare = document.getElementById("socialShare");
const socialTitle = document.getElementById("socialTitle");
const closeShareDialog = document.getElementById("closeShareDialog");
const whatsappShare = document.getElementById("whatsappShare");
const facebookShare = document.getElementById("facebookShare");
const musicButton = document.getElementById("musicButton");
const musicLabel = document.getElementById("musicLabel");
const toast = document.getElementById("toast");
let toastTimer;
let audioContext;
let noteTimer;
let noteIndex = 0;
const melody = [
  [329.63, 1], [329.63, 1], [329.63, 2],
  [329.63, 1], [329.63, 1], [329.63, 2],
  [329.63, 1], [392, 1], [261.63, 1], [293.66, 1], [329.63, 3],
  [349.23, 1], [349.23, 1], [349.23, 1], [349.23, 1], [349.23, 1],
  [329.63, 1], [329.63, 1], [329.63, 1], [329.63, 1],
  [293.66, 1], [293.66, 1], [329.63, 1], [293.66, 1], [392, 2],
];

function updateChristmasCountdown() {
  const now = new Date();

  if (now.getMonth() === 11 && now.getDate() === 25) {
    countdownLabel.textContent = "It's Christmas!";
    countdownUnits.hidden = true;
    return;
  }

  const thisChristmas = new Date(now.getFullYear(), 11, 25);
  const target = now < thisChristmas
    ? thisChristmas
    : new Date(now.getFullYear() + 1, 11, 25);
  let secondsRemaining = Math.floor((target.getTime() - now.getTime()) / 1000);
  const days = Math.floor(secondsRemaining / 86400);
  secondsRemaining %= 86400;
  const hours = Math.floor(secondsRemaining / 3600);
  secondsRemaining %= 3600;
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;

  countdownLabel.textContent = "Christmas is coming in";
  countdownUnits.hidden = false;
  countdownDays.textContent = String(days);
  countdownHours.textContent = String(hours).padStart(2, "0");
  countdownMinutes.textContent = String(minutes).padStart(2, "0");
  countdownSeconds.textContent = String(seconds).padStart(2, "0");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
}

function personalizedPageUrl(name) {
  const url = new URL(window.location.href);
  url.searchParams.set("name", name);
  url.hash = "";
  return url.toString();
}

function applyName(name) {
  senderInput.value = name;
  recipientGreeting.textContent = name;
  document.title = `${name}'s Christmas Wishes`;
}

function playChime(frequency) {
  const now = audioContext.currentTime;
  const fundamental = audioContext.createOscillator();
  const overtone = audioContext.createOscillator();
  const volume = audioContext.createGain();
  const overtoneVolume = audioContext.createGain();

  fundamental.type = "sine";
  fundamental.frequency.value = frequency;
  overtone.type = "sine";
  overtone.frequency.value = frequency * 2.01;
  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.exponentialRampToValueAtTime(0.045, now + 0.025);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
  overtoneVolume.gain.setValueAtTime(0.0001, now);
  overtoneVolume.gain.exponentialRampToValueAtTime(0.012, now + 0.025);
  overtoneVolume.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

  fundamental.connect(volume);
  overtone.connect(overtoneVolume);
  volume.connect(audioContext.destination);
  overtoneVolume.connect(audioContext.destination);
  fundamental.start(now);
  overtone.start(now);
  fundamental.stop(now + 1.45);
  overtone.stop(now + 0.95);
}

function playNextNote() {
  const [frequency, beats] = melody[noteIndex];
  if (frequency) playChime(frequency);

  noteIndex = (noteIndex + 1) % melody.length;
  const phrasePause = noteIndex === 0 ? 900 : 0;
  noteTimer = setTimeout(playNextNote, beats * 360 + phrasePause);
}

function setMusicState(isPlaying) {
  musicButton.setAttribute("aria-pressed", String(isPlaying));
  musicLabel.textContent = isPlaying ? "Pause Jingle Bells" : "Play Jingle Bells";
}

async function startMusic() {
  if (audioContext && audioContext.state === "running") return true;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("Web Audio is not supported");
  }

  audioContext = audioContext || new AudioContextClass();
  let resumeTimer;
  const resumed = await Promise.race([
    audioContext.resume().then(() => true, () => false),
    new Promise((resolve) => {
      resumeTimer = setTimeout(() => resolve(false), 600);
    }),
  ]);
  clearTimeout(resumeTimer);

  if (!resumed || audioContext.state !== "running") {
    musicLabel.textContent = "Tap to play Jingle Bells";
    return false;
  }

  if (!noteTimer) {
    playNextNote();
    setMusicState(true);
  }
  return true;
}

updateChristmasCountdown();
setInterval(updateChristmasCountdown, 1000);

startGreeting.addEventListener("click", () => {
  startGreeting.disabled = true;
  startGreeting.blur();
  touchIntro.setAttribute("aria-hidden", "true");
  touchIntro.classList.add("is-opening");

  startMusic()
    .then((started) => {
      if (!started) showToast("Tap Play Jingle Bells if your browser blocks sound.");
    })
    .catch(() => {
      musicLabel.textContent = "Tap to play Jingle Bells";
      showToast("Music could not be played in this browser.");
    });

  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1600;
  setTimeout(() => {
    touchIntro.hidden = true;
    pageContent.inert = false;
    pageContent.removeAttribute("aria-hidden");
    nameDock.inert = false;
    nameDock.removeAttribute("aria-hidden");
    document.body.classList.remove("intro-active");
    musicButton.focus({ preventScroll: true });
  }, delay);
});

const sharedName = new URLSearchParams(window.location.search).get("name");
if (sharedName) {
  const nameFromLink = sharedName.trim().slice(0, 60);
  if (nameFromLink) applyName(nameFromLink);
}

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = senderInput.value.trim();

  if (!name) {
    showToast("Enter your name to make a Christmas wish.");
    senderInput.focus();
    return;
  }

  applyName(name);
  startMusic().catch(() => {
    musicLabel.textContent = "Tap to play Jingle Bells";
    showToast("Music could not be played in this browser.");
  });

  const message = `Wishing you a Happy Christmas filled with joy, wonder, and cheer.\n\nWith love, ${name}`;
  const shareUrl = personalizedPageUrl(name);
  const whatsappUrl = new URL("https://wa.me/");
  whatsappUrl.searchParams.set("text", `${message}\n\nOpen your greeting: ${shareUrl}`);
  whatsappShare.href = whatsappUrl.toString();

  const facebookUrl = new URL("https://www.facebook.com/sharer/sharer.php");
  facebookUrl.searchParams.set("u", shareUrl);
  facebookUrl.searchParams.set("quote", message);
  facebookShare.href = facebookUrl.toString();

  socialTitle.textContent = `Share your Christmas wish, ${name}`;
  if (!socialShare.open) socialShare.showModal();
  whatsappShare.focus();
});

closeShareDialog.addEventListener("click", () => socialShare.close());

musicButton.addEventListener("click", async () => {
  try {
    if (audioContext && audioContext.state === "running") {
      await audioContext.suspend();
      clearTimeout(noteTimer);
      noteTimer = null;
      setMusicState(false);
      return;
    }

    const started = await startMusic();
    if (!started) showToast("Your browser blocked autoplay. Tap to start Jingle Bells.");
  } catch (error) {
    clearTimeout(noteTimer);
    noteTimer = null;
    showToast("Music could not be played in this browser.");
  }
});

wishButton.addEventListener("click", async () => {
  const sender = senderInput.value.trim();
  const signature = sender ? `\n\nWith love, ${sender}` : "";
  const message = `Wishing you a Happy Christmas filled with joy, wonder, and cheer.${signature}`;
  const shareUrl = sender ? personalizedPageUrl(sender) : window.location.href;
  const text = `${message}\n\nOpen your greeting: ${shareUrl}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: "Christmas Wishes", text, url: shareUrl });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    showToast("Christmas wish copied — ready to send!");
  } catch (error) {
    showToast("Could not share the greeting in this browser.");
  }
});
