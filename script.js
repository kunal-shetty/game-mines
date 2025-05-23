let gridSize = 5;
        let numMines = 5;
        let board = [];
        let revealed = [];
        let baseBet = 0;
        let balance = 100;
        let winnings = 0;
        let multiplier = 1.2;
        let gameActive = false;
        let hardMode = false;
        let cashOutAvailable = false;

        function initParticles() {
            const particlesContainer = document.getElementById('particles');
            const particleCount = 50;
            
            for (let i = 0; i < particleCount; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                
                const size = Math.random() * 5 + 2;
                const posX = Math.random() * 100;
                const posY = Math.random() * 100;
                const delay = Math.random() * 5;
                const duration = Math.random() * 10 + 10;
                const color = `hsl(${Math.random() * 60 + 180}, 70%, 60%)`;
                
                particle.style.width = `${size}px`;
                particle.style.height = `${size}px`;
                particle.style.left = `${posX}%`;
                particle.style.top = `${posY}%`;
                particle.style.backgroundColor = color;
                particle.style.animation = `float ${duration}s linear ${delay}s infinite`;
                particle.style.opacity = Math.random() * 0.5 + 0.1;
                particle.style.borderRadius = '50%';
                particle.style.position = 'absolute';
                
                particlesContainer.appendChild(particle);
            }
            const style = document.createElement('style');
            style.textContent = `
                @keyframes float {
                    0% {
                        transform: translateY(0) translateX(0);
                        opacity: 0.1;
                    }
                    50% {
                        opacity: 0.6;
                    }
                    100% {
                        transform: translateY(-100vh) translateX(20px);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        document.addEventListener('DOMContentLoaded', function() {
            initParticles();
            updateUI();
        });

        function startGame() {
            if (gameActive) {
                showMessage("Game is already in progress!", "error");
                return;
            }

            baseBet = parseFloat(document.getElementById('betAmount').value);
            if (baseBet > balance || baseBet <= 0) {
                showMessage("Invalid bet amount!", "error");
                return;
            }

            balance -= baseBet;
            winnings = baseBet;
            gameActive = true;
            cashOutAvailable = true;
            
            document.getElementById('cashOutBtn').disabled = false;
            updateUI();
            showMessage("Game started! Click tiles to reveal.", "success");

            board = Array(gridSize * gridSize).fill(0);
            revealed = Array(gridSize * gridSize).fill(false);
            
            placeMines();
            renderBoard();
        }

        function placeMines() {
            let minesPlaced = 0;
            let totalMines = hardMode ? (2 * gridSize) : gridSize;
            
            while (minesPlaced < totalMines) {
                let index = Math.floor(Math.random() * board.length);
                if (board[index] !== 'M') {
                    board[index] = 'M';
                    minesPlaced++;
                }
            }
        }

        function renderBoard() {
            const gameBoard = document.getElementById('gameBoard');
            gameBoard.innerHTML = '';
            gameBoard.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
            gameBoard.className = 'grid';

            board.forEach((tile, index) => {
                const div = document.createElement('div');
                div.className = 'tile';
                
                const shine = document.createElement('div');
                shine.style.position = 'absolute';
                shine.style.top = '0';
                shine.style.left = '-100%';
                shine.style.width = '50%';
                shine.style.height = '100%';
                shine.style.background = 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.3), rgba(255,255,255,0))';
                shine.style.transform = 'skewX(-20deg)';
                shine.style.transition = 'left 0.3s';
                div.appendChild(shine);
                
                div.onclick = () => revealTile(index, div);
                div.onmouseenter = () => shine.style.left = '150%';
                gameBoard.appendChild(div);
            });
        }

        function playSound(audioId) {
            const sound = document.getElementById(audioId);
            sound.currentTime = 0;
            sound.play().catch(e => console.log("Audio play failed:", e));
        }

        function revealTile(index, div) {
            if (!gameActive || revealed[index]) return;
            
            revealed[index] = true;
            div.style.pointerEvents = 'none';

            if (board[index] === 'M') {
            
                div.className = 'tile mine';
                div.innerHTML = '<i class="fas fa-bomb"></i>';
                playSound("mineSound");
                
                
                board.forEach((tile, i) => {
                    if (tile === 'M' && !revealed[i]) {
                        const mineDiv = document.getElementById('gameBoard').children[i];
                        mineDiv.className = 'tile mine';
                        mineDiv.innerHTML = '<i class="fas fa-bomb"></i>';
                    }
                });
                
                showMessage(`You hit a mine! Lost $${winnings.toFixed(2)}.`, "error");
                winnings = 0;
                gameActive = false;
                cashOutAvailable = false;
                document.getElementById('cashOutBtn').disabled = true;
            } else {
                
                div.className = 'tile safe';
                div.innerHTML = '<i class="fas fa-gem"></i>';
                playSound("safeSound");
                
                
                winnings *= multiplier;
                
                const allSafeRevealed = board.every((tile, i) => tile === 'M' || revealed[i]);
                if (allSafeRevealed) {
                    balance += winnings;
                    showMessage(`Congratulations! You revealed all safe tiles and won $${winnings.toFixed(2)}!`, "success");
                    playSound("winSound");
                    createConfetti();
                    winnings = 0;
                    gameActive = false;
                    cashOutAvailable = false;
                    document.getElementById('cashOutBtn').disabled = true;
                }
            }
            
            updateUI();
        }

        function cashOut() {
            if (!gameActive || !cashOutAvailable) return;
            
            balance += winnings;
            showMessage(`You cashed out with $${winnings.toFixed(2)}!`, "warning");
            winnings = 0;
            gameActive = false;
            cashOutAvailable = false;
            document.getElementById('cashOutBtn').disabled = true;
            
            updateUI();
        }

        function toggleHardMode() {
            hardMode = !hardMode;
            multiplier = hardMode ? 1.5 : 1.2;
            
            const modeBadge = document.getElementById('modeBadge');
            if (hardMode) {
                modeBadge.innerHTML = '<i class="fas fa-fire"></i><span>Mode: Hard</span>';
                modeBadge.classList.add('active');
                showMessage("Hard Mode ON! Higher risk, higher rewards!", "warning");
            } else {
                modeBadge.innerHTML = '<i class="fas fa-cog"></i><span>Mode: Normal</span>';
                modeBadge.classList.remove('active');
                showMessage("Hard Mode OFF! Safer gameplay.", "success");
            }
            
            document.getElementById('multiplier').textContent = multiplier.toFixed(2);
            updateUI();
        }

        function showMessage(text, type) {
            const messageEl = document.getElementById('message');
            messageEl.textContent = text;
            messageEl.className = 'message';
            
            switch(type) {
                case 'error':
                    messageEl.classList.add('error');
                    break;
                case 'success':
                    messageEl.classList.add('success');
                    break;
                case 'warning':
                    messageEl.classList.add('warning');
                    break;
            }
        }

        function updateUI() {
            document.getElementById('balance').textContent = balance.toFixed(2);
            document.getElementById('winnings').textContent = winnings.toFixed(2);
            document.getElementById('currentBet').textContent = baseBet.toFixed(2);
            document.getElementById('multiplier').textContent = multiplier.toFixed(2);
        }

        function createConfetti() {
            const colors = ['#6c5ce7', '#00cec9', '#fdcb6e', '#ff7675', '#a29bfe'];
            const container = document.querySelector('.container');
            
            for (let i = 0; i < 100; i++) {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                
                const size = Math.random() * 10 + 5;
                const color = colors[Math.floor(Math.random() * colors.length)];
                const animationDuration = Math.random() * 3 + 2;
                
                confetti.style.width = `${size}px`;
                confetti.style.height = `${size}px`;
                confetti.style.backgroundColor = color;
                confetti.style.left = `${Math.random() * 100}%`;
                confetti.style.top = `-10px`;
                confetti.style.position = 'absolute';
                confetti.style.animation = `fall ${animationDuration}s linear forwards`;
                
                // Random shape
                if (Math.random() > 0.5) {
                    confetti.style.borderRadius = '50%';
                } else {
                    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
                }
                
                container.appendChild(confetti);
                
                setTimeout(() => {
                    confetti.remove();
                }, animationDuration * 1000);
            }
            
            const style = document.createElement('style');
            style.textContent = `
                @keyframes fall {
                    to {
                        transform: translateY(100vh) rotate(360deg);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }