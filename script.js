// ================== ELEMENTS ==================
const canvas = document.getElementById("car360");
const ctx = canvas.getContext("2d");
const viewer = document.querySelector(".viewer");

const loader = document.getElementById("loader");
const app = document.getElementById("app");
const progressText = document.getElementById("progress-text");

// ================== CONFIG ==================
const frameCount = 118; // total images
let currentFrame = 0;
const images = [];
let loadedImages = 0;

// ================== HIGH-DPI CANVAS (NO BLUR) ==================
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = viewer.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;

  canvas.style.width = rect.width + "px";
  canvas.style.height = rect.height + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  render();
}

window.addEventListener("resize", resizeCanvas);

// ================== IMAGE PATH ==================
function imagePath(index) {
  return `./images/${String(index + 1).padStart(3, "0")}.jpg`;
}

// ================== PRELOAD IMAGES + LOADER ==================
for (let i = 0; i < frameCount; i++) {
  const img = new Image();
  img.src = imagePath(i);

  img.onload = () => {
    loadedImages++;
    const percent = Math.floor((loadedImages / frameCount) * 100);
    progressText.textContent = `Loading ${percent}%`;

    if (loadedImages === frameCount) {
      startApp();
    }
  };

  images.push(img);
}

// ================== START APP ==================
function startApp() {
  loader.style.opacity = "0";
  loader.style.pointerEvents = "none";

  setTimeout(() => {
    loader.style.display = "none";
    app.classList.remove("hidden");

    resizeCanvas();
    render();
  }, 400);
}

// ================== RENDER IMAGE ==================
function render() {
  const img = images[currentFrame];
  if (!img || !img.complete) return;

  const cw = canvas.width / (window.devicePixelRatio || 1);
  const ch = canvas.height / (window.devicePixelRatio || 1);

  const hRatio = cw / img.width;
  const vRatio = ch / img.height;
  const ratio = Math.min(hRatio, vRatio) * 1.1; // mobile-friendly zoom

  const x = (cw - img.width * ratio) / 2;
  const y = (ch - img.height * ratio) / 2;

  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, x, y, img.width * ratio, img.height * ratio);
}

// ================== THROTTLED RENDER ==================
let ticking = false;
function requestRender() {
  if (!ticking) {
    requestAnimationFrame(() => {
      render();
      ticking = false;
    });
    ticking = true;
  }
}

// ================== DESKTOP DRAG ==================
let isDragging = false;
let lastX = 0;
const speed = 0.15;

canvas.addEventListener("mousedown", (e) => {
  isDragging = true;
  lastX = e.clientX;
});

window.addEventListener("mouseup", () => {
  isDragging = false;
});

window.addEventListener("mousemove", (e) => {
  if (!isDragging) return;

  const delta = e.clientX - lastX;
  lastX = e.clientX;

  currentFrame += Math.floor(delta * speed);
  currentFrame = (currentFrame + frameCount) % frameCount;

  requestRender();
});

// ================== MOBILE TOUCH ==================
canvas.addEventListener("touchstart", (e) => {
  lastX = e.touches[0].clientX;
});

canvas.addEventListener(
  "touchmove",
  (e) => {
    e.preventDefault();

    const touchX = e.touches[0].clientX;
    const delta = touchX - lastX;
    lastX = touchX;

    currentFrame += Math.floor(delta * 0.25);
    currentFrame = (currentFrame + frameCount) % frameCount;

    requestRender();
  },
  { passive: false }
);
