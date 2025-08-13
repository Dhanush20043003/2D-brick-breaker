// script.js
let elem = document.documentElement;
if (elem.requestFullscreen) {
    elem.requestFullscreen();
}
const canvas = document
    .querySelector("#canvas");
const canvas1 = document
    .querySelector("#canvas1");
const ctx = canvas
    .getContext('2d');
const ctx1 = canvas1
    .getContext('2d');

// Location of paddle
let X, Y;

// Location of all the obstacles
let LOC = []
let BALL_RADIUS = 15;
let BALL_VX = 8;
let BALL_VY = 3;
let PADDLE_WIDTH = 150;
let PADDLE_HEIGHT = 10;
let PADDLE_SHIFT = PADDLE_WIDTH / 2;
let CANVAS_WIDTH = 0;
let CANVAS_HEIGHT = 0;
let OBSTACLE_ROW_COUNT = 6
let OBSTACLE_COL_COUNT = 10
let OBSTACLE_START_X = 2
let OBSTACLE_START_Y = 2
let OBSTACLE_PADDING = 5
let OBSTACLE_HEIGHT = 30
let CURRENT_SCORE = 0
let HIGH_SCORE = 0
let FLAG = 0
let PLAYGAME = 0
if (window.screen.width < 800) {
    CANVAS_WIDTH =
        window.screen.width * 0.9;
    CANVAS_HEIGHT =
        window.screen.height * 0.6;
    OBSTACLE_ROW_COUNT = 6
    OBSTACLE_COL_COUNT = 6
    OBSTACLE_HEIGHT = 15
    BALL_RADIUS = 10
    PADDLE_WIDTH = 100
    canvas1.style.display =
        "block";
    canvas1.width =
        window.screen.width * 0.95;
    canvas1.height = 50;
    BALL_VX = 3;
    BALL_VY = 2;
}
else {
    CANVAS_WIDTH = 800;
    CANVAS_HEIGHT = 560;
}
canvas.width = CANVAS_WIDTH
canvas.height = CANVAS_HEIGHT
let OBSTACLE_WIDTH = Math.floor((
    CANVAS_WIDTH - (OBSTACLE_COL_COUNT * 4))
    / OBSTACLE_COL_COUNT)

const Text = {
    text: 'Click to start Playing',
    draw: function (str = '') {
        ctx.clearRect(0,
            (CANVAS_HEIGHT / 2)
            + 20, canvas.width, 100);
        ctx.font = '2em Roboto sans-serif';
        ctx.fillStyle = '#000000';
        if (str == '')
            ctx.fillText(`${this.text}`,
                (CANVAS_WIDTH / 2) - 150,
                CANVAS_HEIGHT / 2 + 60);
        else
            ctx.fillText(str,
                (CANVAS_WIDTH / 2) - 150,
                CANVAS_HEIGHT / 2 + 60);
    },
}
const controller = {
    x: canvas1.width / 2,
    y: canvas1.height / 2,
    radius: BALL_RADIUS,
    draw: function () {
        ctx1.fillStyle = "#000000";
        ctx1.beginPath();
        ctx1.arc(this.x, this.y,
            this.radius, 0,
            Math.PI * 2, true);
        ctx1.fill();
        ctx1.closePath();
        ctx1.beginPath();
        ctx1.moveTo(this.x -
            this.radius - 20, this.y);
        ctx1.lineTo(this.x -
            this.radius - 10,
            this.y + this.radius);
        ctx1.lineTo(this.x -
            this.radius - 10,
            this.y - this.radius);
        ctx1.fill();
        ctx1.closePath();

        ctx1.beginPath();
        ctx1.moveTo(this.x +
            this.radius + 20, this.y);
        ctx1.lineTo(this.x +
            this.radius + 10,
            this.y + this.radius);
        ctx1.lineTo(this.x +
            this.radius + 10,
            this.y - this.radius);
        ctx1.fill();
        ctx1.closePath();

    },
    move: function (e) {
        if (e.touches[0].clientX < canvas1.width
            && e.touches[0].clientX > 0)
            this.x = e.touches[0].clientX;
        else if (e.touches[0].clientX >= canvas1.width)
            this.x = canvas1.width - 20 - this.radius
        else if (e.touches[0].clientX <= 0)
            this.x = 20 + this.radius
        paddle.move({ "offsetX": this.x });
    }
}
const obstacle = {
    height: OBSTACLE_HEIGHT,
    width: OBSTACLE_WIDTH,
    x: OBSTACLE_START_X,
    y: OBSTACLE_START_Y,
    draw: function (x, y) {
        // Add glow effect to the bricks (obstacles)
        ctx.fillStyle = "#ffffff"; // Obstacle color (white)
        ctx.shadowColor = "#ff0000"; // Glow color (red)
        ctx.shadowBlur = 20; // Glow intensity
        ctx.fillRect(x, y, this.width, this.height);
        ctx.shadowBlur = 0; // Reset shadow
    },
    create: function () {
        for (let i = 0; i < LOC.length; i++) {
            this.draw(LOC[i][0], LOC[i][1]);
        }
    },
    destroy: function (x, y) {
        ctx.clearRect(x, y, OBSTACLE_WIDTH, OBSTACLE_HEIGHT);
    },
    createGrid: function () {
        for (let i = 0; i < OBSTACLE_ROW_COUNT; i++) {
            this.x = OBSTACLE_START_X;
            for (let j = 0; j < OBSTACLE_COL_COUNT; j++) {
                LOC.push([this.x, this.y]);
                this.x += this.width + OBSTACLE_PADDING;
            }
            this.y += this.height + OBSTACLE_PADDING;
        }
        this.y = OBSTACLE_START_Y;
    },
};
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: BALL_RADIUS,
    vx: BALL_VX,
    vy: BALL_VY,
    draw: function () {
        ctx.beginPath();
        ctx.fillStyle = "#ffffff"; // Ball color
        ctx.shadowColor = "#00ff00"; // Glow color (green)
        ctx.shadowBlur = 20; // Glow intensity
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, true);
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow
        ctx.closePath();
    },
    move: function () {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x + this.radius >= CANVAS_WIDTH || this.x - this.radius <= 0) this.vx = -this.vx;
        if (this.y + this.radius >= CANVAS_HEIGHT) {
            this.vx = 0;
            this.vy = 0;
            FLAG = 1;
        }
        if (this.y - this.radius <= 0) this.vy = -this.vy;
        if ((this.x >= X) && (this.x <= X + PADDLE_WIDTH) && this.y + this.radius < CANVAS_HEIGHT && this.y + this.radius >= CANVAS_HEIGHT - PADDLE_HEIGHT) this.vy = -this.vy;
        for (let i = 0; i < LOC.length; i++) {
            if (this.x >= LOC[i][0] && this.x <= LOC[i][0] + OBSTACLE_WIDTH && this.y - this.radius >= LOC[i][1] && this.y - this.radius <= LOC[i][1] + OBSTACLE_HEIGHT) {
                obstacle.destroy(LOC[i][0], LOC[i][1]);
                LOC.splice(i, 1);
                this.vy = -this.vy;
                CURRENT_SCORE += 1;
                document.getElementById("curr_score").innerText = `YOUR SCORE : ${CURRENT_SCORE}`;
                this.vy *= 1.005;
                this.vx *= 1.005;
            }
        }
    },
};
const paddle = {
    x: (canvas.width / 2) - (PADDLE_WIDTH / 2),
    y: canvas.height - PADDLE_HEIGHT,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    draw: function () {
        // Add glow effect to the paddle
        ctx.fillStyle = "#ffffff"; // Paddle color
        ctx.shadowColor = "#ff4500"; // Glow color (orange)
        ctx.shadowBlur = 20; // Glow intensity
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0; // Reset shadow after drawing
    },
    move: function (e) {
        X = this.x;
        Y = this.y;
        if (e.offsetX <= 0) this.x = 0;
        else if (e.offsetX >= canvas.width) this.x = canvas.width - PADDLE_WIDTH;
        else this.x = e.offsetX - (PADDLE_WIDTH / 2);
    },
};

function clear() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}
function draw_on_canvas() {
    if (LOC.length == 0 || FLAG == 1) {
        //stop and refresh
        FLAG = 0;
        LOC = [];
        ball.x = CANVAS_WIDTH / 2;
        ball.y = CANVAS_HEIGHT / 2;
        ball.vx = BALL_VX;
        ball.vy = BALL_VY;
        clearInterval(PLAYGAME);
        if (CURRENT_SCORE > HIGH_SCORE)
            HIGH_SCORE = CURRENT_SCORE
        CURRENT_SCORE = 0
        init();
    }
    else {
        document.get
        clear();
        ball.draw();
        paddle.draw();
        obstacle.create();
        ball.move();
    }
}
function init() {
    clear();
    Text.draw();
    canvas.addEventListener('click', x);
    document.getElementById("curr_score")
        .innerText = `YOUR SCORE : ${CURRENT_SCORE}`
    document.getElementById("high_score")
        .innerText = `HIGH SCORE : ${HIGH_SCORE}`
    ball.draw();
    paddle.draw();
    obstacle.createGrid();
    obstacle.create();
    if (window.screen.width < 800) {
        controller.draw();
    };
}
function drawController() {
    ctx1.clearRect(0, 0,
        canvas1.width, canvas1.height);
    controller.draw();
};
if (window.screen.width < 800) {
    canvas1.addEventListener('touchmove', e => {
        controller.move(e);
    });
}
function x() {
    setTimeout(() => {
        PLAYGAME = setInterval(draw_on_canvas, 10);
        setInterval(drawController, 10);
    }, 3000);
    Text.draw('Game starts in 3 secs!');
    canvas.removeEventListener('click', x);
}
canvas.addEventListener('click', x);
canvas.addEventListener('mousemove', e => {
    paddle.move(e);
});

init();
function countdown(startTime, callback) {
    let counter = startTime;
    const interval = setInterval(() => {
        if (counter === 0) {
            clearInterval(interval);
            callback();
            return;
        }
        Text.draw(`Game starts in ${counter}...`);
        counter--;
    }, 1000);
}

function x() {
    countdown(3, () => {
        PLAYGAME = setInterval(draw_on_canvas, 10);
        setInterval(drawController, 10);
    });
    canvas.removeEventListener('click', x);
}

function draw_on_canvas() {
    if (LOC.length == 0 || FLAG == 1) {
        // Stop and refresh
        FLAG = 0;
        LOC = [];
        ball.x = CANVAS_WIDTH / 2;
        ball.y = CANVAS_HEIGHT / 2;
        ball.vx = BALL_VX;
        ball.vy = BALL_VY;
        clearInterval(PLAYGAME);
        showScorePopup();
        if (CURRENT_SCORE > HIGH_SCORE)
            HIGH_SCORE = CURRENT_SCORE
        return;
    }
    clear();
    ball.draw();
    paddle.draw();
    obstacle.create();
    ball.move();
}

function showScorePopup() {
    const popup = document.createElement('div');
    popup.style.position = 'fixed';
    popup.style.top = '50%';
    popup.style.left = '50%';
    popup.style.transform = 'translate(-50%, -50%)';
    popup.style.padding = '20px';
    popup.style.backgroundColor = '#fff';
    popup.style.border = '1px solid #000';
    popup.style.textAlign = 'center';
    popup.style.zIndex = 1000;

    const scoreText = document.createElement('p');
    scoreText.innerText = `Your Score: ${CURRENT_SCORE}`;

    const tryAgainButton = document.createElement('button');
    tryAgainButton.innerText = 'Try Again';
    tryAgainButton.onclick = () => {
        popup.remove();
        CURRENT_SCORE = 0;
        init();
    };

    const cancelButton = document.createElement('button');
    cancelButton.innerText = 'Cancel';
    cancelButton.onclick = () => {
        popup.remove();
    };

    popup.appendChild(scoreText);
    popup.appendChild(tryAgainButton);
    popup.appendChild(cancelButton);
    document.body.appendChild(popup);
}

canvas.addEventListener('click', x);
function showFinalScore(score) {
    const scoreDisplay = document.createElement('h2');
    scoreDisplay.id = 'finalScore';
    scoreDisplay.innerText = `Your Score: ${score}`;
    document.body.appendChild(scoreDisplay);
}
// DOM Elements
const settingsBtn = document.getElementById("settings-btn");
const settingsMenu = document.getElementById("settings-menu");
const controlsMenu = document.getElementById("controls-menu");
const pauseBtn = document.getElementById("pause-btn");
const controlsBtn = document.getElementById("controls-btn");
const mouseBtn = document.getElementById("mouse-btn");
const keyboardBtn = document.getElementById("keyboard-btn");

// Game State
let isPaused = false;
let controlMethod = "keyboard"; // Default

// Toggle Settings Menu
settingsBtn.addEventListener("click", () => {
    settingsMenu.classList.toggle("hidden");
    controlsMenu.classList.add("hidden"); // Hide controls menu if open
});

// Pause Game
pauseBtn.addEventListener("click", () => {
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? "Resume" : "Pause";
    if (isPaused) {
        clearInterval(PLAYGAME); // Stop game updates
    } else {
        PLAYGAME = setInterval(draw_on_canvas, 10); // Resume game updates
        if (window.screen.width < 800) {
            setInterval(drawController, 10); // Resume controller drawing if mobile
        }
    }
});

// Open Controls Menu
controlsBtn.addEventListener("click", () => {
    settingsMenu.classList.add("hidden");
    controlsMenu.classList.remove("hidden");
});

// Choose Mouse Control
mouseBtn.addEventListener("click", () => {
    controlMethod = "mouse";
    controlsMenu.classList.add("hidden");
    settingsMenu.classList.remove("hidden");
    alert("Control set to Mouse");
    applyMouseControl();
});

// Choose Keyboard Control
keyboardBtn.addEventListener("click", () => {
    controlMethod = "keyboard";
    controlsMenu.classList.add("hidden");
    settingsMenu.classList.remove("hidden");
    alert("Control set to Keyboard");
    applyKeyboardControl();
});

// Implement Mouse Control Logic
function applyMouseControl() {
    document.addEventListener("mousemove", (e) => {
        if (controlMethod === "mouse" && !isPaused) {
            const gameCanvas = document.querySelector("canvas");
            const paddle = document.getElementById("paddle");
            const canvasRect = gameCanvas.getBoundingClientRect();
            const mouseX = e.clientX - canvasRect.left;
            paddle.style.left = `${Math.max(0, Math.min(mouseX, canvasRect.width - paddle.offsetWidth))}px`;
        }
    });
}

// Implement Keyboard Control Logic
function applyKeyboardControl() {
    document.addEventListener("keydown", (e) => {
        if (controlMethod === "keyboard" && !isPaused) {
            const paddle = document.getElementById("paddle");
            const step = 15; // Adjust paddle speed
            if (e.key === "ArrowLeft") {
                paddle.style.left = `${Math.max(0, paddle.offsetLeft - step)}px`;
            } else if (e.key === "ArrowRight") {
                paddle.style.left = `${Math.min(window.innerWidth - paddle.offsetWidth, paddle.offsetLeft + step)}px`;
            }
        }
    });
}

// Game Loop
function gameLoop() {
    if (!isPaused) {
        // Your game logic here (e.g., ball movement, collision detection, etc.)
    }
    requestAnimationFrame(gameLoop); // Continue the game loop
}

// Start the game loop
gameLoop();

// Updated draw_on_canvas function
function draw_on_canvas() {
    if (isPaused) return; // Do nothing if the game is paused

    if (LOC.length === 0 || FLAG === 1) {
        // Stop and refresh
        FLAG = 0;
        LOC = [];
        ball.x = CANVAS_WIDTH / 2;
        ball.y = CANVAS_HEIGHT / 2;
        ball.vx = BALL_VX;
        ball.vy = BALL_VY;
        clearInterval(PLAYGAME);
        showScorePopup();
        if (CURRENT_SCORE > HIGH_SCORE)
            HIGH_SCORE = CURRENT_SCORE;
        return;
    }
    clear();
    ball.draw();
    paddle.draw();
    obstacle.create();
    ball.move();
}
function showInstructions() {
    document.getElementById('instructions-popup').style.display = 'block';
}

function closeInstructions() {
    document.getElementById('instructions-popup').style.display = 'none';
}
