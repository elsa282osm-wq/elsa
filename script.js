// Game Variables
let score = 0;
let timeLeft = 0;
let gameTimerId = null;
let currentLevel = 1;

// Configuration
const BASE_TIME = 30;
const BASE_TARGET = 5;

// Grab our HTML elements
const cat = document.getElementById('cat');
const gameArea = document.getElementById('game-area');
const scoreBoard = document.getElementById('score-board');
const timerDisplay = document.getElementById('timer-display');
const levelDisplay = document.getElementById('level-display');

// Screens
const startScreen = document.getElementById('start-screen');
const gameControls = document.getElementById('game-controls');
const controlMsg = document.getElementById('control-msg');

// Buttons
const btnStartGame = document.getElementById('btn-start-game');
const btnRestart = document.getElementById('btn-restart');
const btnNextLevel = document.getElementById('btn-next-level');

// --- AUDIO SYSTEM ---
// We will try to load a real file. If it fails, we use the synthesizer.
let useSynth = false;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// 1. reliable CDN Link (Meow MP3)
const meowFile = new Audio("https://cdn.jsdelivr.net/gh/kurisubrooks/emoji-sounds@master/mp3/1f431.mp3");
meowFile.volume = 0.6;

// Detect if file fails to load
meowFile.addEventListener('error', function (e) {
    console.log("Audio file failed to load. Switching to Synth.", e);
    useSynth = true;
});

// 2. Synthesizer Function (Fallback)
function playSynthMeow() {
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.type = 'triangle';

    const now = audioCtx.currentTime;
    // Classic Meow Pitch Curve
    oscillator.frequency.setValueAtTime(800, now); // Start
    oscillator.frequency.linearRampToValueAtTime(1600, now + 0.1); // Me- (Up)
    oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.5); // -ow (Down)

    // Volume Envelope
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    oscillator.start(now);
    oscillator.stop(now + 0.6);
}

// 3. Main Play Function
function playSound() {
    if (useSynth) {
        playSynthMeow();
    } else {
        // Clone to play overlapping sounds
        const clone = meowFile.cloneNode();
        clone.volume = 0.6;
        clone.play().catch(e => {
            console.log("Play failed, trying synth:", e);
            playSynthMeow(); // Fallback if blocked
        });
    }
}
// --------------------

// Function: Move the cat
function makeItMove() {
    const areaWidth = gameArea.clientWidth;
    const areaHeight = gameArea.clientHeight;
    // Calculate random X and Y (subtract 70px)
    const randomX = Math.floor(Math.random() * (areaWidth - 70));
    const randomY = Math.floor(Math.random() * (areaHeight - 70));

    cat.style.left = randomX + 'px';
    cat.style.top = randomY + 'px';
    cat.style.transform = 'none';
}

// Function: Update Score
function onCatClicked() {
    // If controls are showing or start screen is up, ignore clicks
    if (gameControls.style.display === 'block' || startScreen.style.display === 'flex') return;

    playSound(); // Play the audio (File or Synth)
    score++;

    const target = BASE_TARGET + (currentLevel - 1) * 2;
    scoreBoard.innerText = "Score: " + score + " / " + target;

    if (score >= target) {
        winLevel();
    } else {
        makeItMove();
    }
}

// Function: Count down
function countDown() {
    timeLeft--;
    timerDisplay.innerText = "Time: " + timeLeft + "s";

    if (timeLeft <= 0) {
        loseGame();
    }
}

// Win Level
function winLevel() {
    clearInterval(gameTimerId);
    controlMsg.innerText = "LEVEL " + currentLevel + " COMPLETE! 🎉";
    controlMsg.style.color = "#4ecdc4";

    gameControls.style.display = 'block';
    cat.style.display = 'none';

    btnNextLevel.style.display = 'inline-block';
    btnRestart.style.display = 'none';
}

// Lose Game
function loseGame() {
    clearInterval(gameTimerId);
    controlMsg.innerText = "GAME OVER! 😢";
    controlMsg.style.color = "#ff6b6b";

    gameControls.style.display = 'block';
    cat.style.display = 'none';

    btnNextLevel.style.display = 'none';
    btnRestart.style.display = 'inline-block';
}

// Start Game Logic
function startGame(level) {
    currentLevel = level;
    score = 0;

    let timeCalc = BASE_TIME - ((currentLevel - 1) * 3);
    if (timeCalc < 10) timeCalc = 10;
    timeLeft = timeCalc;

    const target = BASE_TARGET + (currentLevel - 1) * 2;

    scoreBoard.innerText = "Score: 0 / " + target;
    timerDisplay.innerText = "Time: " + timeLeft + "s";
    levelDisplay.innerText = "Level: " + currentLevel;

    startScreen.style.display = 'none';
    gameControls.style.display = 'none';
    cat.style.display = 'block';

    makeItMove();
    if (gameTimerId) clearInterval(gameTimerId);
    gameTimerId = setInterval(countDown, 1000);
}

// BUTTON LISTENERS
btnStartGame.addEventListener('click', function () {
    // Attempt to unlock audio immediately
    if (audioCtx.state === 'suspended') audioCtx.resume();

    // Try forcing a play
    meowFile.play().then(() => {
        meowFile.pause();
        meowFile.currentTime = 0;
    }).catch(e => {
        console.log("Autoplay blocked, enabling synth");
        useSynth = true;
    });

    startGame(1);
});

btnRestart.addEventListener('click', function () {
    startGame(1);
});

btnNextLevel.addEventListener('click', function () {
    startGame(currentLevel + 1);
});

cat.addEventListener('click', onCatClicked);
