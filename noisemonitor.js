let audioContext = null;
let analyser = null;
let microphone = null;
let dataArray = null;

const canvas = document.getElementById("canvas-monitor");
const ctx = canvas.getContext("2d");
const dbText = document.getElementById("soundlevel");
const startBtn = document.getElementById("startBtn");

startBtn.onclick = startAudio;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

async function startAudio() {
    if (audioContext) return;

    audioContext = new AudioContext();

    if (audioContext.state === "suspended") {
        await audioContext.resume();
    }

    const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
    });

    microphone = audioContext.createMediaStreamSource(stream);

    analyser = audioContext.createAnalyser();
    analyser.fftSize = 1024;

    microphone.connect(analyser);

    dataArray = new Uint8Array(analyser.fftSize);

    update();
}

function update() {
    requestAnimationFrame(update);

    analyser.getByteTimeDomainData(dataArray);

    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
        const v = (dataArray[i] - 128) / 128;
        sum += v * v;
    }

    const rms = Math.sqrt(sum / dataArray.length);
    const level = Math.min(100, Math.floor(rms * 300));

    dbText.textContent = "Sound Level: " + level;

    drawLevel(level);
    checkAlert(level);
}

function drawLevel(level) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barHeight = level / 100 * canvas.height;

    ctx.fillStyle = level > 70 ? "red" : "lime";
    ctx.fillRect(0, canvas.height - barHeight, canvas.width, barHeight);
}

function checkAlert(level) {
    if (level > 75 && navigator.vibrate) {
        navigator.vibrate(200);
    }
}
