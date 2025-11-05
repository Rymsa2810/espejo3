// Elementos principales
const publicidad = document.getElementById('publicidad');
const camara = document.getElementById('camara');
const videoCamara = document.getElementById('videoCamara');
const canvasSalida = document.getElementById('canvasSalida');
const ctx = canvasSalida.getContext('2d');
const mensaje = document.getElementById('mensaje');
const mediaDisplay = document.getElementById('mediaDisplay');

// Archivos multimedia en la raíz
const mediaFiles = ["video1.mp4", "video2.mp4", "imagen1.jpg"];
let currentMedia = 0;

// Mensajes motivacionales
const mensajes = [
  "¡Tú puedes lograrlo!",
  "Este producto está hecho para ti.",
  "¡Luce increíble hoy!",
  "¡Atrévete a probar algo nuevo!",
  "Tu mejor versión empieza aquí.",
  "¡Siente la diferencia!"
];

// Mostrar siguiente elemento de publicidad
function nextMedia() {
  currentMedia = (currentMedia + 1) % mediaFiles.length;
  const file = mediaFiles[currentMedia];

  if (file.endsWith('.mp4')) {
    const video = document.createElement('video');
    video.src = file;
    video.autoplay = true;
    video.loop = false;
    video.muted = true;
    video.playsInline = true;
    video.id = "mediaDisplay";
    video.style.width = "100%";
    video.style.height = "100%";
    video.style.objectFit = "cover";
    video.onended = nextMedia;
    publicidad.replaceChildren(video);
  } else {
    const img = document.createElement('img');
    img.src = file;
    img.id = "mediaDisplay";
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";
    publicidad.replaceChildren(img);
    setTimeout(nextMedia, 8000); // 8 segundos
  }
}

// Iniciar ciclo de publicidad
nextMedia();

let lastDetection = Date.now();
let detecting = false;

// Configuración de MediaPipe
const faceDetection = new FaceDetection({
  locateFile: (file) =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`,
});

faceDetection.setOptions({
  modelSelection: 0,
  minDetectionConfidence: 0.6,
});

faceDetection.onResults(onResults);

// Inicializar cámara
async function iniciarCamara() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  videoCamara.srcObject = stream;

  const camera = new Camera(videoCamara, {
    onFrame: async () => {
      await faceDetection.send({ image: videoCamara });
    },
    width: 640,
    height: 480,
  });
  camera.start();
}

// Al recibir resultados
function onResults(results) {
  // Dibujar video real en canvas
  ctx.save();
  ctx.clearRect(0, 0, canvasSalida.width, canvasSalida.height);
  ctx.drawImage(results.image, 0, 0, canvasSalida.width, canvasSalida.height);
  ctx.restore();

  // Detección facial
  if (results.detections && results.detections.length > 0) {
    lastDetection = Date.now();
    if (!detecting) mostrarCamara();
  }
}

// Mostrar modo cámara
function mostrarCamara() {
  detecting = true;
  publicidad.classList.add("oculto");
  camara.classList.remove("oculto");
  mensaje.textContent = mensajes[Math.floor(Math.random() * mensajes.length)];
  iniciarCamara();

  // Monitorear detección
  const interval = setInterval(() => {
    if (Date.now() - lastDetection > 3000) { // 3 segundos sin detección
      camara.classList.add("oculto");
      publicidad.classList.remove("oculto");
      detecting = false;
      clearInterval(interval);
      nextMedia();
    }
  }, 500);
}

// Solicitar permiso de cámara
navigator.mediaDevices.getUserMedia({ video: true })
  .then(() => console.log("Permiso de cámara concedido."))
  .catch(err => console.error("Error al acceder a la cámara:", err));

// Ajustar tamaño de canvas
window.addEventListener("resize", () => {
  canvasSalida.width = window.innerWidth;
  canvasSalida.height = window.innerHeight;
});
canvasSalida.width = window.innerWidth;
canvasSalida.height = window.innerHeight;

