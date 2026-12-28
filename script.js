
"use strict";

// =============================================
// ELEMENTOS
// =============================================

const canvas = document.getElementById("heartCanvas");
const ctx = canvas.getContext("2d");

const playButton = document.getElementById("playButton");
const startScreen = document.getElementById("startScreen");
const centerMessage = document.getElementById("centerMessage");
const typedWord = document.getElementById("typedWord");

// =============================================
// CONFIGURAÇÕES
// =============================================

const colors = [
  "#ff36c7",
  "#ff70d5",
  "#d8a5ff",
  "#b66aff",
  "#a855f7",
  "#38bdf8",
  "#b9ecff",
  "#e5b7ff"
];

const words = [
  "Amor", "Love", "Amour", "Liebe", "Aşk",
  "愛", "Ti amo", "Te quiero", "사랑", "حُب",
  "Linda", "Beautiful", "Wonderful", "Belle",
  "Bella", "Hermosa", "Gorgeous", "Lovely",
  "Magnifique", "Bellissima", "Bonita",
  "Maravilhosa", "Incrível", "Encantadora",
  "Especial", "Admirável", "Radiante",
  "Elegante", "Deslumbrante", "Perfeita",
  "Gentil", "Doce", "Carismática", "Charmosa",
  "Única", "Brilhante", "Inteligente",
  "Graciosa", "Delicada", "Preciosa",
  "Magnífica", "Cativante", "Fascinante",
  "Shining", "Amazing", "Adorable",
  "Beautiful soul", "Special", "Unique",
  "Graceful", "Sweet", "Lovely soul",
  "Precious", "Wonderful soul", "Angel",
  "Belleza", "Preciosa", "Encantadora",
  "Wunderschön", "Wunderbar", "Einzigartig",
  "美しい", "素敵", "綺麗", "愛しい",
  "아름다워", "멋져", "특별해",
  "جميلة", "رائعة", "مميزة",
  "Güzel", "Harika", "Özel",
  "Mooi", "Prachtig", "Bijzonder",
  "Meravigliosa", "Splendida", "Dolce",
  "Jeito especial", "Luz própria",
  "Sorriso lindo", "Beleza única",
  "Personalidade incrível", "Alegria",
  "Simpatia", "Doçura", "Autêntica",
  "Cheia de encanto", "Beleza natural",
  "Um sorriso especial", "Cheia de luz",
  "Seu jeito encanta", "Você é especial",
  "Presença marcante", "Olhar bonito",
  "Uma pessoa incrível", "Brilho próprio",
  "Quero você", "Minha vida",
  "Penso em você", "Você me encanta",
  "Meu carinho", "Meu segredo",
  "Meu sorriso favorito", "Meu encanto",
  "Uma vontade bonita", "Você faz diferença",
  "Quero estar por perto", "Gosto do seu jeito",
  "Meu pensamento favorito", "Carinho",
  "Encanto", "Doçura", "Felicidade",
  "Sorria", "Dream", "Hope", "Shine",
  "Forever", "Beautiful", "Magic",
  "Étoile", "Émerveillement", "Cœur",
  "Amore", "Tesoro", "Stella",
  "Vida", "Flor", "Estrela", "Luz"
];

// =============================================
// ESTADO
// =============================================

let width = 0;
let height = 0;
let dpr = 1;

let heartPath = new Path2D();

let heartSize = 0;
let heartX = 0;
let heartY = 0;

let heartWords = [];
let particles = [];

let started = false;
let finished = false;

let animationStart = 0;
let animationFrame = null;
let typingTimer = null;
let lastFrameTime = 0;

let lastWidth = 0;
let lastHeight = 0;
let lastDpr = 0;

// =============================================
// CONSTRUÇÃO DO CORAÇÃO
// =============================================

function createHeart() {
  const mobile = width < 600;

  // O coração respeita largura E altura da tela.
  const horizontalLimit = mobile
    ? (width - 30) / 2.06
    : Math.min(width * 0.25, (width - 50) / 2.06);

  const verticalLimit = (height - 100) / 2.03;

  heartSize = Math.max(
    35,
    Math.min(horizontalLimit, verticalLimit)
  );

  heartX = width / 2;

  // Mantém espaço para a assinatura na parte inferior.
  heartY = (
    height + 18 - 48 + heartSize * 0.23
  ) / 2;

  const s = heartSize;

  heartPath = new Path2D();

  heartPath.moveTo(heartX, heartY + s * 0.90);

  heartPath.bezierCurveTo(
    heartX - s * 0.18,
    heartY + s * 0.70,
    heartX - s * 1.03,
    heartY + s * 0.08,
    heartX - s * 0.96,
    heartY - s * 0.48
  );

  heartPath.bezierCurveTo(
    heartX - s * 0.90,
    heartY - s * 1.13,
    heartX - s * 0.20,
    heartY - s * 1.12,
    heartX,
    heartY - s * 0.48
  );

  heartPath.bezierCurveTo(
    heartX + s * 0.20,
    heartY - s * 1.12,
    heartX + s * 0.90,
    heartY - s * 1.13,
    heartX + s * 0.96,
    heartY - s * 0.48
  );

  heartPath.bezierCurveTo(
    heartX + s * 1.03,
    heartY + s * 0.08,
    heartX + s * 0.18,
    heartY + s * 0.70,
    heartX,
    heartY + s * 0.90
  );

  heartPath.closePath();
}

// =============================================
// POSIÇÃO DO NOME
// =============================================

function positionCenter() {
  const mobile = width < 600;

  centerMessage.style.left = heartX + "px";

  centerMessage.style.top =
    heartY + heartSize * (mobile ? 0.04 : 0.02) + "px";
}

// =============================================
// ÁREA RESERVADA PARA GABY
// =============================================

function isInsideCenter(x, y) {
  const mobile = width < 600;

  const rx = heartSize * (mobile ? 0.40 : 0.34);
  const ry = heartSize * (mobile ? 0.22 : 0.205);

  const centerY =
    heartY + heartSize * (mobile ? 0.04 : 0.02);

  const dx = (x - heartX) / rx;
  const dy = (y - centerY) / ry;

  return dx * dx + dy * dy < 1;
}

// =============================================
// VERIFICAÇÃO DA FORMA
// =============================================

function isInsideHeart(x, y) {
  return ctx.isPointInPath(heartPath, x, y);
}

// =============================================
// ESTRELAS
// =============================================

function createParticles() {
  particles = [];

  const total = Math.min(
    100,
    Math.max(45, Math.floor(width * height / 7000))
  );

  for (let i = 0; i < total; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.35,
      alpha: Math.random() * 0.65 + 0.15,
      speed: Math.random() * 0.22 + 0.04,
      phase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}

// =============================================
// EMBARALHAR PALAVRAS
// =============================================

function shuffledWords() {
  const list = [...words];

  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [list[i], list[j]] = [list[j], list[i]];
  }

  return list;
}

// =============================================
// CRIAR PALAVRAS DENTRO DO CORAÇÃO
// =============================================

function createWords() {
  heartWords = [];

  const mobile = width < 600;

  const baseFont = mobile
    ? Math.max(7, Math.min(10, heartSize * 0.024))
    : 11.5;

  const minFont = mobile ? 6.2 : 8;

  const rowGap = mobile
    ? baseFont * 1.55
    : 17;

  const horizontalGap = mobile
    ? baseFont * 0.38
    : 6;

  const list = shuffledWords();

  let wordIndex = 0;

  const top = heartY - heartSize * 1.04;
  const bottom = heartY + heartSize * 0.83;

  for (let y = top; y <= bottom; y += rowGap) {
    const segments = [];
    let segmentStart = null;

    const left = heartX - heartSize * 1.02;
    const right = heartX + heartSize * 1.02;

    // Identifica os espaços disponíveis em cada linha.
    for (let x = left; x <= right; x += 1.5) {
      const inside =
        isInsideHeart(x, y) &&
        !isInsideCenter(x, y);

      if (inside && segmentStart === null) {
        segmentStart = x;
      }

      if (!inside && segmentStart !== null) {
        segments.push({
          start: segmentStart,
          end: x
        });

        segmentStart = null;
      }
    }

    if (segmentStart !== null) {
      segments.push({
        start: segmentStart,
        end: right
      });
    }

    segments.forEach(segment => {
      const available = segment.end - segment.start;

      if (available < baseFont * 1.5) return;

      const lineWords = [];
      let usedWidth = 0;
      let attempts = 0;

      // Procura palavras que realmente caibam no espaço.
      while (
        usedWidth < available - 3 &&
        attempts < list.length
      ) {
        const word = list[wordIndex % list.length];

        let selectedSize = baseFont;
        let measured = 0;

        while (selectedSize >= minFont) {
          ctx.font = `600 ${selectedSize}px Arial`;

          measured = ctx.measureText(word).width;

          if (
            measured <= available - usedWidth - 3
          ) {
            break;
          }

          selectedSize -= 0.5;
        }

        wordIndex++;
        attempts++;

        if (selectedSize < minFont) {
          continue;
        }

        lineWords.push({
          text: word,
          width: measured,
          size: selectedSize
        });

        usedWidth += measured + horizontalGap;
      }

      if (lineWords.length === 0) return;

      usedWidth -= horizontalGap;

      // Centraliza as palavras dentro de cada segmento.
      let cursor =
        segment.start + (available - usedWidth) / 2;

      lineWords.forEach(item => {
        heartWords.push({
          text: item.text,
          targetX: cursor,
          targetY: y,

          // Começam fora da área visível e chegam ao destino.
          x: Math.random() * width,
          y: Math.random() * height,

          color: colors[
            Math.floor(Math.random() * colors.length)
          ],

          size: item.size,
          delay: Math.random() * 0.24
        });

        cursor += item.width + horizontalGap;
      });
    });
  }
}

// =============================================
// FUNDO ANIMADO
// =============================================

function drawBackground(now = 0, delta = 1) {
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = "#03020a";
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    heartX,
    heartY,
    5,
    heartX,
    heartY,
    Math.max(width, height) * 0.65
  );

  glow.addColorStop(0, "rgba(115, 35, 150, 0.13)");
  glow.addColorStop(0.5, "rgba(35, 20, 75, 0.07)");
  glow.addColorStop(1, "rgba(3, 2, 10, 0)");

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  particles.forEach(p => {
    const twinkle =
      0.5 + 0.5 * Math.sin(now * 0.0015 + p.phase);

    // Movimento proporcional ao tempo, não ao FPS.
    p.y -= p.speed * delta;

    if (p.y < -5) {
      p.y = height + 5;
      p.x = Math.random() * width;
    }

    ctx.save();

    ctx.globalAlpha =
      p.alpha * (0.55 + twinkle * 0.45);

    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 9;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });
}

// =============================================
// CONTORNO NEON
// =============================================

function drawHeartGlow() {
  ctx.save();

  ctx.lineJoin = "round";

  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255, 54, 199, 0.9)";
  ctx.shadowColor = "#ff36c7";
  ctx.shadowBlur = 22;
  ctx.stroke(heartPath);

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 14;
  ctx.stroke(heartPath);

  ctx.restore();
}

// =============================================
// ANIMAÇÃO DAS PALAVRAS
// =============================================

function drawWords(progress) {
  let allArrived = true;

  ctx.save();

  // Impede qualquer palavra de ultrapassar o coração.
  ctx.clip(heartPath);

  heartWords.forEach(word => {
    const localProgress = Math.max(
      0,
      Math.min(
        1,
        (progress - word.delay) / 0.76
      )
    );

    const eased =
      1 - Math.pow(1 - localProgress, 3);

    const x =
      word.x + (word.targetX - word.x) * eased;

    const y =
      word.y + (word.targetY - word.y) * eased;

    if (localProgress < 1) {
      allArrived = false;
    }

    ctx.save();

    ctx.globalAlpha = eased;
    ctx.font = `600 ${word.size}px Arial`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    ctx.fillStyle = word.color;
    ctx.shadowColor = word.color;
    ctx.shadowBlur = 7;

    ctx.fillText(word.text, x, y);

    ctx.restore();
  });

  ctx.restore();

  return allArrived;
}

// =============================================
// MENSAGEM CENTRAL
// =============================================

function showMessage() {
  if (finished) return;

  finished = true;

  centerMessage.classList.add("show");

  const message = "Especial";

  let index = 0;

  if (typingTimer) {
    clearInterval(typingTimer);
  }

  typedWord.textContent = "";

  typingTimer = setInterval(() => {
    typedWord.textContent =
      message.slice(0, index + 1);

    index++;

    if (index >= message.length) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }, 150);
}

// =============================================
// ANIMAÇÃO PRINCIPAL
// =============================================

function animate(now) {
  if (!started) return;

  const delta = lastFrameTime
    ? Math.min((now - lastFrameTime) / 16.67, 3)
    : 1;

  lastFrameTime = now;

  drawBackground(now, delta);

  const elapsed = now - animationStart;

  const progress = Math.min(
    elapsed / 4200,
    1
  );

  const arrived = drawWords(progress);

  drawHeartGlow();

  if (progress >= 1 && arrived) {
    showMessage();
  }

  animationFrame = requestAnimationFrame(animate);
}

// =============================================
// INICIAR ANIMAÇÃO
// =============================================

function startAnimation() {
  if (started) return;

  started = true;
  finished = false;

  startScreen.classList.add("hide");

  createWords();

  animationStart = performance.now();
  lastFrameTime = 0;

  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
  }

  animationFrame = requestAnimationFrame(animate);
}

// =============================================
// REDIMENSIONAR TELA
// =============================================

function resizeCanvas(force = false) {
  const newWidth = window.innerWidth;
  const newHeight = window.innerHeight;
  const newDpr = Math.min(
    window.devicePixelRatio || 1,
    2
  );

  if (
    !force &&
    newWidth === lastWidth &&
    newHeight === lastHeight &&
    newDpr === lastDpr
  ) {
    return;
  }

  lastWidth = newWidth;
  lastHeight = newHeight;
  lastDpr = newDpr;

  width = newWidth;
  height = newHeight;
  dpr = newDpr;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  ctx.setTransform(
    dpr,
    0,
    0,
    dpr,
    0,
    0
  );

  createHeart();
  createParticles();
  positionCenter();

  if (started) {
    createWords();

    animationStart = performance.now();
    lastFrameTime = 0;
    finished = false;

    centerMessage.classList.remove("show");
    typedWord.textContent = "";

    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }

    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }

    animationFrame = requestAnimationFrame(animate);
  } else {
    drawBackground();
    drawHeartGlow();
  }
}

// =============================================
// EVENTOS
// =============================================

playButton.addEventListener("click", event => {
  event.preventDefault();
  startAnimation();
});

window.addEventListener("resize", () => {
  resizeCanvas();
});

window.addEventListener("orientationchange", () => {
  setTimeout(() => resizeCanvas(true), 250);
});

// Ajuda a acompanhar mudanças da área visível no celular.
if (window.visualViewport) {
  window.visualViewport.addEventListener(
    "resize",
    () => resizeCanvas(true)
  );
}

// =============================================
// INICIALIZAÇÃO
// =============================================

resizeCanvas(true);