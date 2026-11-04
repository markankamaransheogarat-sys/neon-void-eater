// VOID EATER: Main Game Engine & Controller
(function() {
    'use strict';

    class GameApp {
        constructor() {
            this.canvas = document.getElementById('game-canvas');
            this.screenFlash = document.getElementById('screen-flash');
            this.levelBadge = document.querySelector('.level-badge');
            this.levelName = document.querySelector('.level-name');
            this.progressFill = document.querySelector('.progress-fill');
            this.scoreDisplay = document.querySelector('.score-display');
            this.comboBanner = document.querySelector('.combo-banner');
            this.timerValue = document.querySelector('.timer-value');
            this.tutorialHint = document.getElementById('tutorial-hint');
            this.modalScreen = document.getElementById('modal-screen');
            this.restartBtn = document.querySelector('.restart-btn');

            // Game state
            this.score = 0;
            this.swallowedCount = 0;
            this.combo = 0;
            this.maxCombo = 0;
            this.comboTimer = 0;
            this.gameTime = 90.0; // 90 seconds
            this.isGameOver = false;
            this.hasInteracted = false;

            // Touch / Pointer Tracking
            this.raycaster = new THREE.Raycaster();
            this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
            this.pointer = new THREE.Vector2();
            this.intersectionPoint = new THREE.Vector3();
            this.isPointerDown = false;

            this.init();
        }

        init() {
            // Three.js Scene Setup
            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0x040509);
            this.scene.fog = new THREE.FogExp2(0x040509, 0.018);

            this.renderer = new THREE.WebGLRenderer({
                canvas: this.canvas,
                antialias: true,
                powerPreference: 'high-performance'
            });
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

            // Isometric 3rd-Person Angled Camera
            this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 200);
            this.cameraOffset = new THREE.Vector3(0, 28, 22);
            this.camera.position.copy(this.cameraOffset);
            this.camera.lookAt(0, 0, 0);

            // Lighting Setup
            this.setupLighting();

            // Instantiate City & Void Hole
            this.city = new window.CityBuilder(this.scene);
            this.hole = new window.VoidHole(this.scene);

            // Input Listeners
            this.setupInput();

            // Window resize
            window.addEventListener('resize', () => this.onResize());

            // Restart button listener
            if (this.restartBtn) {
                const restart = (e) => {
                    e.preventDefault();
                    this.restartGame();
                };
                this.restartBtn.addEventListener('click', restart);
                this.restartBtn.addEventListener('touchstart', restart);
            }

            // Start Animation Loop
            this.lastTime = performance.now();
            requestAnimationFrame((t) => this.loop(t));
        }

        setupLighting() {
            const ambient = new THREE.AmbientLight(0x223348, 1.2);
            this.scene.add(ambient);

            // Cyberpunk directional moonlight
            const moon = new THREE.DirectionalLight(0x00f5ff, 1.4);
            moon.position.set(20, 35, 20);
            moon.castShadow = true;
            moon.shadow.mapSize.width = 1024;
            moon.shadow.mapSize.height = 1024;
            const d = 35;
            moon.shadow.camera.left = -d;
            moon.shadow.camera.right = d;
            moon.shadow.camera.top = d;
            moon.shadow.camera.bottom = -d;
            this.scene.add(moon);

            // Secondary magenta backlight
            const rim = new THREE.DirectionalLight(0xff007f, 0.8);
            rim.position.set(-25, 25, -25);
            this.scene.add(rim);

            // Glowing light attached to the Hole
            this.holeLight = new THREE.PointLight(0x00f5ff, 2.0, 15, 2);
            this.holeLight.position.set(0, 1.5, 0);
            this.scene.add(this.holeLight);
        }

        setupInput() {
            const onDown = (clientX, clientY) => {
                if (window.voidAudio) window.voidAudio.ensureContext();
                this.isPointerDown = true;
                this.updatePointer(clientX, clientY);

                if (!this.hasInteracted) {
                    this.hasInteracted = true;
                    if (this.tutorialHint) this.tutorialHint.style.opacity = '0';
                }
            };

            const onMove = (clientX, clientY) => {
                if (this.isPointerDown) {
                    this.updatePointer(clientX, clientY);
                }
            };

            const onUp = () => {
                this.isPointerDown = false;
            };

            // Touch listeners
            window.addEventListener('touchstart', (e) => {
                const t = e.touches[0];
                onDown(t.clientX, t.clientY);
            }, { passive: false });

            window.addEventListener('touchmove', (e) => {
                if (this.isPointerDown) {
                    const t = e.touches[0];
                    onMove(t.clientX, t.clientY);
                }
            }, { passive: false });

            window.addEventListener('touchend', onUp);
            window.addEventListener('touchcancel', onUp);

            // Mouse listeners (desktop testing)
            window.addEventListener('mousedown', (e) => {
                if (e.target.closest('#modal-screen')) return;
                onDown(e.clientX, e.clientY);
            });

            window.addEventListener('mousemove', (e) => {
                onMove(e.clientX, e.clientY);
            });

            window.addEventListener('mouseup', onUp);
        }

        updatePointer(clientX, clientY) {
            this.pointer.x = (clientX / window.innerWidth) * 2 - 1;
            this.pointer.y = -(clientY / window.innerHeight) * 2 + 1;

            this.raycaster.setFromCamera(this.pointer, this.camera);
            if (this.raycaster.ray.intersectPlane(this.groundPlane, this.intersectionPoint)) {
                this.hole.setTargetPosition(this.intersectionPoint.x, this.intersectionPoint.z);
            }
        }

        onResize() {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        }

        onSwallowed(prop) {
            this.swallowedCount++;

            // Combo logic
            this.combo++;
            this.comboTimer = 2.4; // 2.4s to chain next eat
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;

            const multiplier = Math.min(8, 1 + Math.floor(this.combo / 4));
            const earnedPoints = prop.points * multiplier;
            this.score += earnedPoints;

            // Add XP to Void Hole
            this.hole.addXP(prop.points, (lvl, title) => this.onLevelUp(lvl, title));

            // Sound feedback based on size
            if (window.voidAudio) {
                if (prop.tier === 1) {
                    window.voidAudio.playPlop(1.0 + Math.random() * 0.4);
                } else {
                    window.voidAudio.playCrunch();
                }

                if (this.combo > 1 && this.combo % 3 === 0) {
                    window.voidAudio.playCombo(multiplier);
                }
            }

            // Spawn floating text
            this.spawnFloatText(`+${earnedPoints}`, prop.mesh.position, multiplier > 1 ? '#ff007f' : '#00f5ff');

            // Bump score UI
            if (this.scoreDisplay) {
                this.scoreDisplay.textContent = this.score.toLocaleString();
                this.scoreDisplay.classList.add('bump');
                setTimeout(() => this.scoreDisplay.classList.remove('bump'), 80);
            }
        }

        onLevelUp(level, title) {
            if (this.levelBadge) this.levelBadge.textContent = `LVL ${level}`;
            if (this.levelName) this.levelName.textContent = title;

            // Screen flash effect
            if (this.screenFlash) {
                this.screenFlash.style.opacity = '1';
                setTimeout(() => { this.screenFlash.style.opacity = '0'; }, 300);
            }

            if (window.voidAudio) window.voidAudio.playLevelUp();

            // Spawn big announcement text
            this.spawnFloatText(`LEVEL UP! ${title}`, this.hole.position, '#ffea00');
        }

        spawnFloatText(text, worldPos, color = '#00f5ff') {
            const screenPos = worldPos.clone().project(this.camera);
            const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-(screenPos.y * 0.5) + 0.5) * window.innerHeight;

            const el = document.createElement('div');
            el.className = 'float-text';
            el.textContent = text;
            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
            el.style.color = color;
            document.body.appendChild(el);

            setTimeout(() => el.remove(), 750);
        }

        restartGame() {
            // Remove existing city props
            for (let i = 0; i < this.city.props.length; i++) {
                this.scene.remove(this.city.props[i].mesh);
            }
            this.city.props = [];
            this.city.populateCity();

            // Reset hole
            this.hole.radius = 1.25;
            this.hole.targetRadius = 1.25;
            this.hole.level = 1;
            this.hole.xp = 0;
            this.hole.setTargetPosition(0, 0);
            this.hole.position.set(0, 0, 0);
            this.hole.updateScale();
            this.hole.rimMat.color.setHex(0x00f5ff);

            // Reset stats
            this.score = 0;
            this.swallowedCount = 0;
            this.combo = 0;
            this.maxCombo = 0;
            this.comboTimer = 0;
            this.gameTime = 90.0;
            this.isGameOver = false;

            if (this.scoreDisplay) this.scoreDisplay.textContent = '0';
            if (this.levelBadge) this.levelBadge.textContent = 'LVL 1';
            if (this.levelName) this.levelName.textContent = 'MICRO VORTEX';
            if (this.progressFill) this.progressFill.style.width = '0%';
            if (this.modalScreen) this.modalScreen.style.display = 'none';
        }

        endGame() {
            this.isGameOver = true;
            if (this.modalScreen) {
                const totalProps = this.city.props.length;
                const pct = Math.min(100, Math.round((this.swallowedCount / totalProps) * 100));

                document.getElementById('stat-eaten').textContent = `${this.swallowedCount} / ${totalProps}`;
                document.getElementById('stat-pct').textContent = `${pct}%`;
                document.getElementById('stat-combo').textContent = `x${Math.min(8, 1 + Math.floor(this.maxCombo / 4))}`;
                document.getElementById('stat-score').textContent = this.score.toLocaleString();

                this.modalScreen.style.display = 'flex';
            }
        }

        updateHUD(delta) {
            // Timer countdown
            if (!this.isGameOver) {
                this.gameTime -= delta;
                if (this.gameTime <= 0) {
                    this.gameTime = 0;
                    this.endGame();
                }

                if (this.timerValue) {
                    const secs = Math.ceil(this.gameTime);
                    this.timerValue.textContent = `0:${secs < 10 ? '0' : ''}${secs}`;
                }
            }

            // Combo timer decay
            if (this.comboTimer > 0) {
                this.comboTimer -= delta;
                if (this.comboBanner) {
                    const mult = Math.min(8, 1 + Math.floor(this.combo / 4));
                    this.comboBanner.textContent = mult > 2 ? `🔥 FRENZY x${mult}!` : `⚡ COMBO x${mult}`;
                    this.comboBanner.classList.add('active');
                }
            } else {
                this.combo = 0;
                if (this.comboBanner) this.comboBanner.classList.remove('active');
            }

            // Progress bar
            if (this.progressFill) {
                const ratio = this.hole.getProgressRatio() * 100;
                this.progressFill.style.width = `${ratio}%`;
            }
        }

        loop(time) {
            requestAnimationFrame((t) => this.loop(t));

            const delta = Math.min((time - this.lastTime) / 1000, 0.1);
            this.lastTime = time;

            if (!this.isGameOver) {
                // Update hole and swallow physics
                this.hole.update(delta, time * 0.001, this.city.props, (prop) => this.onSwallowed(prop));

                // Hole point light follows hole position
                this.holeLight.position.x = this.hole.position.x;
                this.holeLight.position.z = this.hole.position.z;

                // Camera follows hole position smoothly
                const targetCamX = this.hole.position.x + this.cameraOffset.x;
                const targetCamZ = this.hole.position.z + this.cameraOffset.z;
                const camLerp = 1.0 - Math.exp(-6.0 * delta);
                this.camera.position.x += (targetCamX - this.camera.position.x) * camLerp;
                this.camera.position.z += (targetCamZ - this.camera.position.z) * camLerp;
                this.camera.lookAt(this.hole.position.x, 0, this.hole.position.z);
            }

            this.updateHUD(delta);

            this.renderer.render(this.scene, this.camera);
        }
    }

    // Launch game on DOM load
    window.addEventListener('DOMContentLoaded', () => {
        new GameApp();
    });
})();
