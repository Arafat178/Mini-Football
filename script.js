// সব HTML এলিমেন্ট গুলোকে সিলেক্ট করা
const player = document.getElementById('player');
const opponent = document.getElementById('opponent');
const ball = document.getElementById('ball');
const gameBoard = document.getElementById('game-board');
const moveLeftBtn = document.getElementById('move-left');
const moveRightBtn = document.getElementById('move-right');
const kickBtn = document.getElementById('kick');
const playerScoreElem = document.getElementById('player-score');
const opponentScoreElem = document.getElementById('opponent-score');
const kickSound = document.getElementById('kick-sound');

// গেম বোর্ডের মাপ
const boardWidth = gameBoard.clientWidth;
const boardHeight = gameBoard.clientHeight;

// প্লেয়ার, অপোনেন্ট এবং বলের মাপ
const playerWidth = player.offsetWidth;
const playerHeight = player.offsetHeight;
const opponentWidth = opponent.offsetWidth;
const opponentHeight = opponent.offsetHeight;
const ballWidth = ball.offsetWidth;
const ballHeight = ball.offsetHeight;

// প্লেয়ার এবং অপোনেন্টের Y পজিশন (স্থির)
const playerY = boardHeight - playerHeight - 10;
const opponentY = 10;

// গেমের ভ্যারিয়েবল
let playerX = (boardWidth - playerWidth) / 2;
let opponentX = (boardWidth - opponentWidth) / 2;
let ballX = (boardWidth - ballWidth) / 2;
let ballY = (boardHeight - ballHeight) / 2;

let ballSpeedX = 0;
let ballSpeedY = 0;

let playerScore = 0;
let opponentScore = 0;

// প্লেয়ারকে সরানোর ফাংশন
function updatePlayerPosition() {
    player.style.left = playerX + 'px';
}

// কিক সাউন্ড বাজানোর ফাংশন
function playKickSound() {
    kickSound.currentTime = 0;
    kickSound.play().catch(e => console.error("Error playing sound:", e));
}

// কিক করার এনিমেশন
function animateKick(element) {
    element.classList.add('kicking');
    setTimeout(() => {
        element.classList.remove('kicking');
    }, 100);
}

// বামে যাওয়ার বাটন
moveLeftBtn.addEventListener('mousedown', () => {
    const interval = setInterval(() => {
        if (playerX > 0) {
            playerX -= 10;
            updatePlayerPosition();
        }
    }, 50);
    moveLeftBtn.onmouseup = () => clearInterval(interval);
    moveLeftBtn.onmouseleave = () => clearInterval(interval);
});

// ডানে যাওয়ার বাটন
moveRightBtn.addEventListener('mousedown', () => {
    const interval = setInterval(() => {
        if (playerX < boardWidth - playerWidth) {
            playerX += 10;
            updatePlayerPosition();
        }
    }, 50);
    moveRightBtn.onmouseup = () => clearInterval(interval);
    moveRightBtn.onmouseleave = () => clearInterval(interval);
});

// কিক বাটন
kickBtn.addEventListener('click', () => {
    const playerCenterX = playerX + playerWidth / 2;
    const playerCenterY = playerY + playerHeight / 2;
    const ballCenterX = ballX + ballWidth / 2;
    const ballCenterY = ballY + ballHeight / 2;

    const distance = Math.sqrt(Math.pow(playerCenterX - ballCenterX, 2) + Math.pow(playerCenterY - ballCenterY, 2));

    const kickRadius = 50; 
    if (distance < kickRadius) {
        ballSpeedY = -10;
        ballSpeedX = (ballCenterX - playerCenterX) / 5;
        playKickSound();
        animateKick(player);
    }
});


// বলের অবস্থান আপডেট করার ফাংশন
function moveBall() {
    ballX += ballSpeedX;
    ballY += ballSpeedY;
    ballSpeedX *= 0.985;
    ballSpeedY *= 0.985;

    if (ballX <= 0 || ballX >= boardWidth - ballWidth) {
        ballSpeedX *= -1;
    }
    if (ballY <= 0) {
        playerScore++;
        playerScoreElem.innerText = playerScore;
        resetPositions('player');
    }
    if (ballY >= boardHeight - ballHeight) {
        opponentScore++;
        opponentScoreElem.innerText = opponentScore;
        resetPositions('opponent');
    }
    
    ball.style.left = ballX + 'px';
    ball.style.top = ballY + 'px';
}


// --- প্রধান পরিবর্তন এখানে ---
// উন্নত AI সহ প্রতিপক্ষের মুভমেন্ট
function moveOpponent() {
    const chaseSpeed = 0.12; // অপোনেন্টের গতি সামান্য বাড়ানো হলো
    const opponentCenter = opponentX + opponentWidth / 2;
    const ballCenter = ballX + ballWidth / 2;
    
    // রক্ষণাত্মক অবস্থান: বল যখন তার অর্ধেকের পেছনে থাকে
    let targetX = ballCenter;
    if (ballY < boardHeight / 2) {
        // বল এবং নিজের গোলের মাঝখানে থাকার চেষ্টা করবে
        const goalCenter = boardWidth / 2;
        targetX = ballCenter + (goalCenter - ballCenter) * 0.3; // বল এবং গোলের মাঝামাঝি একটি জায়গায় যাবে
    }

    // লক্ষ্যবস্তুর দিকে ধাওয়া করা
    const distanceToTarget = targetX - opponentCenter;
    if (Math.abs(distanceToTarget) > 5) {
         opponentX += distanceToTarget * chaseSpeed;
    }

    // সীমানার বাইরে যেতে না দেওয়া
    if (opponentX < 0) opponentX = 0;
    if (opponentX > boardWidth - opponentWidth) opponentX = boardWidth - opponentWidth;
    opponent.style.left = opponentX + 'px';

    // বুদ্ধিমান কিক করার লজিক
    const kickRadius = 50;
    const distanceToBall = Math.sqrt(Math.pow(opponentCenter - ballCenter, 2) + Math.pow((opponentY + opponentHeight / 2) - (ballY + ballHeight / 2), 2));
    
    // বল কিক করার মতো অবস্থায় থাকলে
    if (distanceToBall < kickRadius) {
        // লক্ষ্য: প্লেয়ারের গোলপোস্টের মাঝখান
        const playerGoalCenter = boardWidth / 2;
        
        // গোলপোস্টের দিকে ভেক্টর নির্ণয়
        const aimDirectionX = playerGoalCenter - ballCenter;
        
        const kickPower = 10; // কিকের শক্তি
        
        ballSpeedY = kickPower; // নিচের দিকে গতি
        // লক্ষ্যবস্তুর দিকে নিশানা করে X-অক্ষের গতি সেট করা
        ballSpeedX = (aimDirectionX / boardWidth) * kickPower;

        playKickSound();
        animateKick(opponent);
    }
}


// গোল হওয়ার পর সবকিছু আগের জায়গায় ফিরিয়ে আনা
function resetPositions(scorer) {
    playerX = (boardWidth - playerWidth) / 2;
    opponentX = (boardWidth - opponentWidth) / 2;
    ballX = (boardWidth - ballWidth) / 2;
    
    if (scorer === 'player') {
        ballY = opponentY + opponentHeight + 5;
    } else {
        ballY = playerY - ballHeight - 5;
    }
    
    ballSpeedX = 0;
    ballSpeedY = 0;
    
    player.style.left = playerX + 'px';
    opponent.style.left = opponentX + 'px';
    ball.style.left = ballX + 'px';
    ball.style.top = ballY + 'px';
}

// মূল গেম লুপ
function gameLoop() {
    moveBall();
    moveOpponent();
    requestAnimationFrame(gameLoop);
}

// গেম শুরু করা
resetPositions('opponent'); 
gameLoop();