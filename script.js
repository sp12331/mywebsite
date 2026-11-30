$(document).ready(function () {
    // Sticky navbar on scroll
    $(window).scroll(function () {
        if (this.scrollY > 20) {
            $('.navbar').addClass("sticky");
        } else {
            $('.navbar').removeClass("sticky");
        }

        // Scroll-up button show/hide
        if (this.scrollY > 500) {
            $('.scroll-up-btn').addClass("show");
        } else {
            $('.scroll-up-btn').removeClass("show");
        }
    });

    // Scroll to top
    $('.scroll-up-btn').click(function () {
        $('html').animate({ scrollTop: 0 });
        $('html').css("scrollBehavior", "auto");
    });

    // Smooth scroll on menu items click
    $('.navbar .menu li a').click(function () {
        $('html').css("scrollBehavior", "smooth");
    });

    // Toggle menu/navbar
    $('.menu-btn').click(function () {
        $('.navbar .menu').toggleClass("active");
        $('.menu-btn i').toggleClass("active");
    });

    // Typing text animation
    var typed = new Typed(".typing", {
        strings: ["Technologist", "Influencer", "Blogger", "Engineer", "Developer", "Content Creator"],
        typeSpeed: 100,
        backSpeed: 60,
        loop: true
    });

    var typed = new Typed(".typing-2", {
        strings: ["Technologist", "Influencer", "Blogger", "Engineer", "Developer", "Content Creator"],
        typeSpeed: 100,
        backSpeed: 60,
        loop: true
    });

    // Owl carousel for videos
    $('.carousel').owlCarousel({
        margin: 20,
        loop: true,
        autoplay: true,
        autoplayTimeout: 3000,
        autoplayHoverPause: true,
        responsive: {
            0: {
                items: 1,
                nav: false
            },
            600: {
                items: 2,
                nav: false
            },
            1000: {
                items: 3,
                nav: false
            }
        }
    });

    // Dark/Light theme toggle
    const themeToggle = document.querySelector('#theme-toggle');
    const themeIcon = themeToggle.querySelector('i');
    const body = document.body;

    // Check for saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    }

    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark');
        if (body.classList.contains('dark')) {
            themeIcon.classList.replace('fa-moon', 'fa-sun');
            localStorage.setItem('theme', 'dark');
        } else {
            themeIcon.classList.replace('fa-sun', 'fa-moon');
            localStorage.setItem('theme', 'light');
        }
    });

    // Contact form submission
    $('#contact-form').submit(function (e) {
        e.preventDefault();

        // Get form data
        const name = $('.field.name input').val();
        const email = $('.field.email input').val();
        const subject = $('.field input[type="text"]').val();
        const message = $('.textarea textarea').val();

        // Simple validation
        if (!name || !email || !subject || !message) {
            alert('Please fill in all fields');
            return;
        }

        // Simulate form submission
        $('.button-area button').html('<i class="fas fa-spinner fa-spin"></i> Sending...');
        $('.button-area button').prop('disabled', true);

        setTimeout(() => {
            alert('Thank you for your message! I\'ll get back to you soon.');
            $('#contact-form')[0].reset();
            $('.button-area button').html('Send message');
            $('.button-area button').prop('disabled', false);
        }, 1500);
    });

    // Dinosaur Game Implementation
    const modal = document.getElementById('dinoGameModal');
    const closeBtn = document.querySelector('.dino-close');
    const startBtn = document.getElementById('startBtn');
    const jumpBtn = document.getElementById('jumpBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const reloadBtn = document.getElementById('reloadBtn');
    const gameToggle = document.getElementById('game-toggle');
    const playGameBtn = document.getElementById('play-game-btn');
    const canvas = document.getElementById('dinoCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    const gameSpeedElement = document.getElementById('gameSpeed');

    // Game variables
    let gameRunning = false;
    let gamePaused = false;
    let score = 0;
    let highScore = localStorage.getItem('dinoHighScore') || 0;
    let gameSpeed = 5;
    let gravity = 0.5;
    let gameLoopId = null;
    let lastTime = 0;
    let obstacleTimer = 0;
    let cloudTimer = 0;

    // Dino properties
    const dino = {
        x: 80,
        y: 200,
        width: 45,
        height: 65,
        velocityY: 0,
        jumping: false,
        grounded: true,
        frame: 0
    };

    // Obstacles array
    let obstacles = [];

    // Ground
    const ground = {
        y: 250,
        height: 25
    };

    // Cloud array
    let clouds = [];

    // Initialize high score
    highScoreElement.textContent = highScore;
    gameSpeedElement.textContent = gameSpeed.toFixed(1);

    // Show game modal
    function showGame() {
        modal.style.display = 'flex';
        resetGame();
        drawStaticScreen();
        document.activeElement.blur(); // Remove focus from button
    }

    // Hide game modal
    function hideGame() {
        modal.style.display = 'none';
        gameRunning = false;
        gamePaused = false;
        if (gameLoopId) {
            cancelAnimationFrame(gameLoopId);
            gameLoopId = null;
        }
    }

    // Reset game
    function resetGame() {
        score = 0;
        gameSpeed = 5;
        obstacles = [];
        clouds = [];
        dino.y = 200;
        dino.velocityY = 0;
        dino.jumping = false;
        dino.grounded = true;
        dino.frame = 0;
        updateScore();
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
        gamePaused = false;
        obstacleTimer = 0;
        cloudTimer = 0;
    }

    // Update score display
    function updateScore() {
        scoreElement.textContent = score;
        gameSpeedElement.textContent = gameSpeed.toFixed(1);
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('dinoHighScore', highScore);
        }
    }

    // Draw dinosaur with animation
    function drawDino() {
        dino.frame++;

        // Body with gradient
        const gradient = ctx.createLinearGradient(dino.x, dino.y, dino.x, dino.y + dino.height);
        gradient.addColorStop(0, '#333');
        gradient.addColorStop(1, '#555');
        ctx.fillStyle = gradient;
        ctx.fillRect(dino.x, dino.y, dino.width, dino.height);

        // Eye with animation
        ctx.fillStyle = 'white';
        const eyeX = dino.jumping ? dino.x + 28 : dino.x + 25 + Math.sin(dino.frame * 0.2) * 2;
        const eyeY = dino.y + 15;
        ctx.fillRect(eyeX, eyeY, 10, 10);
        ctx.fillStyle = 'black';
        ctx.fillRect(eyeX + 3, eyeY + 3, 4, 4);

        // Mouth
        ctx.beginPath();
        if (dino.jumping) {
            ctx.arc(dino.x + 20, dino.y + 35, 10, 0.2 * Math.PI, 0.8 * Math.PI);
        } else {
            ctx.moveTo(dino.x + 15, dino.y + 35);
            ctx.lineTo(dino.x + 30, dino.y + 35);
        }
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Legs with walking animation
        ctx.fillStyle = '#333';
        if (dino.grounded) {
            const legOffset = Math.sin(dino.frame * 0.3) * 6;
            ctx.fillRect(dino.x - 5, dino.y + dino.height, 12, 18);
            ctx.fillRect(dino.x + dino.width - 7, dino.y + dino.height, 12, 18);

            // Animated leg positions
            ctx.fillRect(dino.x - 5 + legOffset, dino.y + dino.height - 5, 8, 10);
            ctx.fillRect(dino.x + dino.width - 3 - legOffset, dino.y + dino.height - 5, 8, 10);
        } else {
            // Jumping position
            ctx.fillRect(dino.x - 3, dino.y + dino.height, 10, 12);
            ctx.fillRect(dino.x + dino.width - 7, dino.y + dino.height, 10, 12);
        }

        // Tail
        ctx.beginPath();
        ctx.moveTo(dino.x - 10, dino.y + dino.height - 15);
        ctx.lineTo(dino.x - 25, dino.y + dino.height - 10);
        ctx.lineTo(dino.x - 15, dino.y + dino.height - 5);
        ctx.closePath();
        ctx.fillStyle = '#333';
        ctx.fill();
    }

    // Draw ground with pattern
    function drawGround() {
        // Ground base
        const groundGradient = ctx.createLinearGradient(0, ground.y, 0, ground.y + ground.height);
        groundGradient.addColorStop(0, '#666');
        groundGradient.addColorStop(1, '#444');
        ctx.fillStyle = groundGradient;
        ctx.fillRect(0, ground.y, canvas.width, ground.height);

        // Ground pattern
        ctx.fillStyle = '#777';
        for (let i = (dino.frame * 2) % 20; i < canvas.width; i += 20) {
            ctx.fillRect(i, ground.y, 15, 8);
        }
    }

    // Draw clouds
    function drawClouds() {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        clouds.forEach(cloud => {
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, 15, 0, Math.PI * 2);
            ctx.arc(cloud.x + 20, cloud.y - 8, 22, 0, Math.PI * 2);
            ctx.arc(cloud.x + 45, cloud.y, 18, 0, Math.PI * 2);
            ctx.arc(cloud.x + 65, cloud.y - 5, 15, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // Draw obstacles
    function drawObstacles() {
        obstacles.forEach(obstacle => {
            // Main cactus body
            const cactusGradient = ctx.createLinearGradient(
                obstacle.x,
                ground.y - obstacle.height,
                obstacle.x,
                ground.y
            );
            cactusGradient.addColorStop(0, '#2a9d8f');
            cactusGradient.addColorStop(1, '#21867a');
            ctx.fillStyle = cactusGradient;
            ctx.fillRect(obstacle.x, ground.y - obstacle.height, obstacle.width, obstacle.height);

            // Cactus arms based on type
            if (obstacle.type === 'double' || obstacle.type === 'triple') {
                ctx.fillRect(obstacle.x - 12, ground.y - obstacle.height + 25, 24, 12);
                ctx.fillRect(obstacle.x + obstacle.width - 12, ground.y - obstacle.height + 45, 24, 12);
            }

            if (obstacle.type === 'triple') {
                ctx.fillRect(obstacle.x - 8, ground.y - obstacle.height + 65, 20, 10);
            }

            // Cactus details
            ctx.fillStyle = '#1a7c6f';
            for (let i = 10; i < obstacle.height; i += 20) {
                ctx.fillRect(obstacle.x + 5, ground.y - obstacle.height + i, obstacle.width - 10, 4);
            }
        });
    }

    // Update dino physics
    function updateDino(deltaTime) {
        // Apply gravity
        if (!dino.grounded) {
            dino.velocityY += gravity;
            dino.y += dino.velocityY;

            // Ground collision
            if (dino.y >= ground.y - dino.height) {
                dino.y = ground.y - dino.height;
                dino.velocityY = 0;
                dino.grounded = true;
                dino.jumping = false;
            }
        }
    }

    // Make dino jump
    function jump() {
        if (dino.grounded && gameRunning && !gamePaused) {
            dino.velocityY = -13;
            dino.grounded = false;
            dino.jumping = true;
        }
    }

    // Create obstacle
    function createObstacle() {
        const height = 40 + Math.random() * 50;
        const types = ['single', 'double', 'double', 'triple'];
        const type = types[Math.floor(Math.random() * types.length)];

        obstacles.push({
            x: canvas.width,
            height: height,
            width: 24,
            passed: false,
            type: type
        });
    }

    // Create cloud
    function createCloud() {
        clouds.push({
            x: canvas.width,
            y: 40 + Math.random() * 100,
            speed: 1 + Math.random() * 2
        });
    }

    // Update obstacles
    function updateObstacles(deltaTime) {
        obstacleTimer += deltaTime;

        // Move obstacles
        for (let i = obstacles.length - 1; i >= 0; i--) {
            obstacles[i].x -= gameSpeed;

            // Check collision
            if (
                dino.x < obstacles[i].x + obstacles[i].width &&
                dino.x + dino.width > obstacles[i].x &&
                dino.y < ground.y &&
                dino.y + dino.height > ground.y - obstacles[i].height
            ) {
                gameOver();
                return;
            }

            // Increase score when passing obstacle
            if (!obstacles[i].passed && obstacles[i].x < dino.x) {
                obstacles[i].passed = true;
                score++;
                updateScore();

                // Increase speed every 10 points
                if (score % 10 === 0) {
                    gameSpeed += 0.7;
                }
            }

            // Remove off-screen obstacles
            if (obstacles[i].x < -100) {
                obstacles.splice(i, 1);
            }
        }

        // Create new obstacles at random intervals
        if (obstacleTimer > 1000 && Math.random() < 0.02) {
            createObstacle();
            obstacleTimer = 0;
        }
    }

    // Update clouds
    function updateClouds(deltaTime) {
        cloudTimer += deltaTime;

        // Move clouds
        for (let i = clouds.length - 1; i >= 0; i--) {
            clouds[i].x -= clouds[i].speed;

            // Remove off-screen clouds
            if (clouds[i].x < -100) {
                clouds.splice(i, 1);
            }
        }

        // Create new clouds
        if (cloudTimer > 500 && Math.random() < 0.01) {
            createCloud();
            cloudTimer = 0;
        }
    }

    // Draw game info on canvas
    function drawGameInfo() {
        // Score
        ctx.fillStyle = '#333';
        ctx.font = 'bold 22px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Score: ${score}`, 20, 35);

        // High score
        ctx.fillText(`High: ${highScore}`, 20, 65);

        // Speed
        ctx.fillText(`Speed: ${gameSpeed.toFixed(1)}`, 20, 95);

        // Game status
        if (gamePaused) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'white';
            ctx.font = 'bold 40px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
            ctx.font = '20px Arial';
            ctx.fillText('Press P or click Resume to continue', canvas.width / 2, canvas.height / 2 + 40);
        }
    }

    // Game over screen
    function gameOver() {
        gameRunning = false;

        // Draw semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Game over text
        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 50);

        ctx.font = '28px Arial';
        ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2);
        ctx.fillText(`High Score: ${highScore}`, canvas.width / 2, canvas.height / 2 + 40);

        ctx.font = '20px Arial';
        ctx.fillText('Click START to play again', canvas.width / 2, canvas.height / 2 + 90);
    }

    // Main game loop
    function gameLoop(timestamp) {
        if (!lastTime) lastTime = timestamp;
        const deltaTime = timestamp - lastTime;
        lastTime = timestamp;

        if (!gameRunning || gamePaused) {
            gameLoopId = requestAnimationFrame(gameLoop);
            return;
        }

        // Clear canvas with sky gradient
        const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGradient.addColorStop(0, '#87CEEB');
        skyGradient.addColorStop(1, '#E0F7FF');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw game elements
        drawClouds();
        drawGround();
        drawObstacles();
        drawDino();
        drawGameInfo();

        // Update game state
        updateDino(deltaTime);
        updateObstacles(deltaTime);
        updateClouds(deltaTime);

        gameLoopId = requestAnimationFrame(gameLoop);
    }

    // Start game
    function startGame() {
        if (!gameRunning) {
            resetGame();
            gameRunning = true;
            gamePaused = false;
            pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            lastTime = 0;
            gameLoopId = requestAnimationFrame(gameLoop);
        } else if (gamePaused) {
            togglePause();
        }
    }

    // Toggle pause
    function togglePause() {
        gamePaused = !gamePaused;
        pauseBtn.innerHTML = gamePaused ?
            '<i class="fas fa-play"></i> Resume' :
            '<i class="fas fa-pause"></i> Pause';

        if (!gamePaused && gameRunning) {
            lastTime = 0;
            gameLoopId = requestAnimationFrame(gameLoop);
        }
    }

    // Draw static screen when game is not running
    function drawStaticScreen() {
        // Clear with sky gradient
        const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGradient.addColorStop(0, '#87CEEB');
        skyGradient.addColorStop(1, '#E0F7FF');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        drawGround();
        drawDino();

        // Draw sample obstacles
        ctx.fillStyle = '#2a9d8f';
        ctx.fillRect(400, ground.y - 70, 24, 70);
        ctx.fillRect(388, ground.y - 45, 24, 12);
        ctx.fillRect(412, ground.y - 25, 24, 12);

        ctx.fillRect(550, ground.y - 50, 24, 50);
        ctx.fillRect(538, ground.y - 30, 24, 12);

        // Draw clouds
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(200, 80, 15, 0, Math.PI * 2);
        ctx.arc(220, 70, 22, 0, Math.PI * 2);
        ctx.arc(245, 80, 18, 0, Math.PI * 2);
        ctx.fill();

        // Draw instruction text
        ctx.fillStyle = '#333';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Dino Adventure', canvas.width / 2, 120);
        ctx.font = '20px Arial';
        ctx.fillText('Click START to begin your adventure!', canvas.width / 2, 160);
        ctx.font = '16px Arial';
        ctx.fillText('Avoid the cacti and survive as long as you can!', canvas.width / 2, 190);
    }

    const playGameBtnFooter = document.getElementById('play-game-btn-footer');

    // Event Listeners
    closeBtn.addEventListener('click', hideGame);
    gameToggle.addEventListener('click', showGame);
    if (playGameBtn) playGameBtn.addEventListener('click', showGame);
    if (playGameBtnFooter) playGameBtnFooter.addEventListener('click', showGame);
    startBtn.addEventListener('click', startGame);
    jumpBtn.addEventListener('click', jump);
    pauseBtn.addEventListener('click', togglePause);
    reloadBtn.addEventListener('click', hideGame);

    // Keyboard controls
    document.addEventListener('keydown', function (e) {
        if (modal.style.display === 'flex') {
            if ((e.code === 'Space' || e.code === 'ArrowUp') && gameRunning && !gamePaused) {
                e.preventDefault();
                jump();
            }
            if (e.code === 'Enter' && !gameRunning) {
                startGame();
            }
            if (e.code === 'Escape') {
                hideGame();
            }
            if (e.code === 'KeyP') {
                togglePause();
            }
        }

        // Quick game access with Ctrl+G
        if (e.ctrlKey && e.code === 'KeyG') {
            e.preventDefault();
            showGame();
        }
    });

    // Close modal when clicking outside
    window.addEventListener('click', function (e) {
        if (e.target === modal) {
            hideGame();
        }
    });

    // Network detection - show game if offline
    window.addEventListener('offline', function () {
        showGame();
        // Update modal title for offline mode
        document.querySelector('.dino-header h2').innerHTML =
            '<i class="fas fa-wifi-slash"></i> Offline - Dino Adventure';
    });

    window.addEventListener('online', function () {
        // Update modal title back to normal if game is open
        if (modal.style.display === 'flex') {
            document.querySelector('.dino-header h2').innerHTML =
                '<i class="fas fa-gamepad"></i> Dino Adventure Game';
        }
    });

    // Check network status on load
    if (!navigator.onLine) {
        setTimeout(showGame, 2000);
    }

    // Draw initial static screen
    drawStaticScreen();
});

// Close mobile menu when clicking on a menu item
$(document).on('click', '.navbar .menu li a', function () {
    $('.navbar .menu').removeClass("active");
    $('.menu-btn i').removeClass("active");
});

// Initialize everything when page loads
window.onload = function () {
    // Check if images loaded properly
    const images = document.querySelectorAll('img');
    let loadedCount = 0;
    const totalImages = images.length;

    images.forEach(img => {
        if (img.complete) loadedCount++;
        else {
            img.addEventListener('load', () => {
                loadedCount++;
                // If less than 50% of images loaded after 5 seconds, suggest game
                if (loadedCount / totalImages < 0.5) {
                    setTimeout(() => {
                        if (modal.style.display !== 'flex') {
                            document.querySelector('.game-info p').innerHTML =
                                'Some content didn\'t load properly. Why not play a game while we fix it?';
                        }
                    }, 5000);
                }
            });

            img.addEventListener('error', () => {
                loadedCount++;
            });
        }
    });
};