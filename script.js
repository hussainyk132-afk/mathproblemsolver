document.addEventListener('DOMContentLoaded', () => {
    const authScreen = document.getElementById('auth-screen');
    const appScreen = document.getElementById('app-screen');
    const loginBtn = document.getElementById('login-btn');
    const solveBtn = document.getElementById('solve-btn');
    const clearBtn = document.getElementById('clear-btn');
    const mathInput = document.getElementById('math-input');
    const solutionContainer = document.getElementById('solution-container');
    const solutionDisplay = document.getElementById('solution-display');
    const togglePasswordBtn = document.getElementById('toggle-password');
    const passwordInput = document.getElementById('password');
    const triggerSignIn = document.getElementById('trigger-sign-in');
    
    // Custom Modal Elements
    const customModal = document.getElementById('custom-modal');
    const modalMessage = document.getElementById('modal-message');
    const modalClose = document.getElementById('modal-close');

    // Math Challenge Screen Elements
    const mathChallengeScreen = document.getElementById('math-challenge-screen');
    const questionText = document.getElementById('question-text');
    const challengeAnswerInput = document.getElementById('challenge-answer');
    const verifyChallengeBtn = document.getElementById('verify-challenge-btn');
    let currentChallengeAnswer = 0;

    // --- 1. SECURE LOGIN SYSTEM (MOCK DATABASE) ---
    const USER_DB = {
        "user@math.app": "solve2026",
        "admin@math.app": "gravity-nullified",
        "test@math.app": "test1234"
    };

    loginBtn.addEventListener('click', () => {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const authPanel = document.querySelector('.auth-panel');

        if (USER_DB.hasOwnProperty(email)) {
            if (USER_DB[email] === password) {
                authScreen.classList.remove('active');
                setTimeout(() => {
                    authScreen.style.setProperty('display', 'none', 'important');
                    appScreen.classList.add('active');
                }, 600);
            } else {
                handleLoginFailure(authPanel, "INCORRECT PASSWORD FOR THIS ANTI-GRAVITY PORTAL");
            }
        } else {
            handleLoginFailure(authPanel, "EMAIL NOT FOUND IN THE MASTER DATABASE");
        }
    });

    togglePasswordBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        togglePasswordBtn.textContent = type === 'password' ? '👁️' : '🙈';
    });

    triggerSignIn.addEventListener('click', () => {
        generateMathChallenge();
        mathChallengeScreen.classList.add('active');
        mathChallengeScreen.style.setProperty('display', 'flex', 'important');
        appScreen.classList.remove('active');
    });

    verifyChallengeBtn.addEventListener('click', () => {
        const userAnswer = parseFloat(challengeAnswerInput.value);
        if (userAnswer === currentChallengeAnswer) {
            mathChallengeScreen.classList.remove('active');
            setTimeout(() => {
                mathChallengeScreen.style.setProperty('display', 'none', 'important');
                authScreen.classList.add('active');
                authScreen.style.setProperty('display', 'flex', 'important');
            }, 600);
        } else {
            const panel = document.querySelector('.challenge-panel');
            panel.style.animation = 'none';
            void panel.offsetWidth;
            panel.style.animation = 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both';
            challengeAnswerInput.value = '';
            alert("HUMANITY VERIFICATION FAILED: RE-CALIBRATE AND TRY AGAIN.");
        }
    });

    function generateMathChallenge() {
        const ops = ['+', '-', '*', '/'];
        const op = ops[Math.floor(Math.random() * ops.length)];
        let a = Math.floor(Math.random() * 20) + 1;
        let b = Math.floor(Math.random() * 10) + 1;
        if (op === '/') a = a * b;
        questionText.textContent = `${a} ${op} ${b} = ?`;
        currentChallengeAnswer = eval(`${a} ${op} ${b}`);
        challengeAnswerInput.value = '';
    }

    function handleLoginFailure(panel, message) {
        panel.style.animation = 'none';
        void panel.offsetWidth;
        panel.style.animation = 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both';
        passwordInput.value = '';
        setTimeout(() => {
            showModal(`ACCESS DENIED: ${message}<br><br>HINT: Try user@math.app / solve2026`);
        }, 500);
    }

    function showModal(message) {
        modalMessage.innerHTML = message;
        customModal.classList.remove('hidden');
    }

    modalClose.addEventListener('click', () => {
        customModal.classList.add('hidden');
    });

    // 2. MATH SOLVER LOGIC
    solveBtn.addEventListener('click', () => {
        const inputStr = mathInput.value.trim();
        if (!inputStr) return;

        solveBtn.disabled = true;
        solveBtn.textContent = "CALCULATING...";
        solutionContainer.classList.add('hidden');
        solutionDisplay.style.color = "var(--glow-orange)";

        setTimeout(() => {
            try {
                let displayResult = "";
                let expr = inputStr.trim();
                
                // Preprocessing: 2x -> 2*x
                expr = expr.replace(/(\d+)([a-z])/gi, "$1*$2");

                console.log("Original input:", inputStr);
                console.log("Preprocessed expr:", expr);

                if (window.nerdamer) {
                    try {
                        const val = expr.toLowerCase();
                        if (val.includes('=') || val.includes('solve')) {
                            let solveTerm = expr;
                            if (val.includes('solve(')) {
                                solveTerm = expr.match(/solve\(([^,)]+)/i)[1];
                            }
                            
                            if (solveTerm.includes('=')) {
                                const sides = solveTerm.split('=');
                                solveTerm = `(${sides[0]}) - (${sides[1]})`;
                            }

                            // Solve for the variable
                            const vars = solveTerm.match(/[a-z]/gi) || ['x'];
                            const primaryVar = vars[vars.length - 1] || 'x';
                            
                            const sol = nerdamer.solve(solveTerm, primaryVar);
                            displayResult = sol.toString();
                            
                            // Remove wrapper brackets if solo result
                            if (displayResult.startsWith('[') && displayResult.endsWith(']')) {
                                displayResult = displayResult.slice(1, -1);
                            }
                        } else {
                            // Try general nerdamer eval (integrals, derivatives, etc)
                            displayResult = nerdamer(expr).toString();
                        }
                    } catch (e) {
                        console.warn("Nerdamer Strategy Failed:", e.message);
                    }
                }

                if (!displayResult || displayResult === '[]' || displayResult === 'undefined') {
                    try {
                        // Fallback to MathJS for arithmetic
                        const result = math.evaluate(inputStr);
                        if (result !== undefined && result !== null) {
                            displayResult = typeof result === 'number' ? Number(result.toFixed(6)).toString() : result.toString();
                        }
                    } catch (e) {
                        console.warn("MathJS Strategy Failed:", e.message);
                    }
                }

                if (!displayResult || displayResult === expr || displayResult === '[]' || displayResult === 'undefined') {
                    throw new Error("Zero gravity logic failure");
                }

                showSolution(displayResult);
                triggerCelebration();

            } catch (error) {
                console.error("Solver Failure:", error);
                solutionDisplay.textContent = "SYNTAX ERROR: UNAFFECTED BY GRAVITY";
                solutionContainer.classList.remove('hidden');
            } finally {
                solveBtn.disabled = false;
                solveBtn.textContent = "SOLVE PROBLEM";
            }
        }, 800);
    });

    clearBtn.addEventListener('click', () => {
        mathInput.value = '';
        solutionContainer.classList.add('hidden');
    });

    function showSolution(result) {
        solutionDisplay.textContent = result;
        solutionContainer.classList.remove('hidden');
        solutionContainer.style.opacity = '0';
        requestAnimationFrame(() => {
            solutionContainer.style.transition = 'all 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            solutionContainer.style.opacity = '1';
        });
    }

    function triggerCelebration() {
        const end = Date.now() + (2 * 1000);
        const colors = ['#fb923c', '#ffffff', '#1e3a8a', '#ff9f00', '#00bfff'];
        (function frame() {
            confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.8 }, colors: colors });
            confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.8 }, colors: colors });
            if (Date.now() < end) requestAnimationFrame(frame);
        }());
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: colors });
        playClapSound();
    }

    function playClapSound() {
        if (!window.AudioContext && !window.webkitAudioContext) return;
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const playNoise = () => {
            const bufferSize = audioCtx.sampleRate * 0.1;
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const output = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1000;
            filter.Q.value = 1;
            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);
            noise.start();
            noise.stop(audioCtx.currentTime + 0.1);
        };
        for (let i = 0; i < 5; i++) setTimeout(playNoise, i * 150);
    }
});
