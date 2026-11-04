// Void Singularity Hole Entity with Gravity & Swallow Physics
class VoidHole {
    constructor(scene) {
        this.scene = scene;
        this.position = new THREE.Vector3(0, 0, 0);
        this.targetPosition = new THREE.Vector3(0, 0, 0);

        // Radius & Level Progression
        this.radius = 1.25;
        this.targetRadius = 1.25;
        this.level = 1;
        this.maxLevel = 5;
        this.xp = 0;
        this.xpThresholds = [0, 450, 1400, 3600, 8500, 20000];
        this.levelTitles = [
            '',
            'MICRO VORTEX',
            'URBAN SINKHOLE',
            'DISTRICT DEVOURER',
            'METROPOLIS VOID',
            'OMEGA SINGULARITY'
        ];

        // Smooth movement speed
        this.moveSpeed = 16.0;

        // Visual Accretion Mesh
        this.createVisuals();
    }

    createVisuals() {
        this.group = new THREE.Group();

        // 1. Black Depth Void Disk
        const diskGeo = new THREE.CircleGeometry(1, 48);
        const diskMat = new THREE.MeshBasicMaterial({
            color: 0x000000,
            depthWrite: true
        });
        this.voidDisk = new THREE.Mesh(diskGeo, diskMat);
        this.voidDisk.rotation.x = -Math.PI / 2;
        this.voidDisk.position.y = 0.02;
        this.group.add(this.voidDisk);

        // 2. Luminous Neon Accretion Rim
        const rimGeo = new THREE.RingGeometry(0.85, 1.25, 48);
        this.rimMat = new THREE.MeshBasicMaterial({
            color: 0x00f5ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.95
        });
        this.rimMesh = new THREE.Mesh(rimGeo, this.rimMat);
        this.rimMesh.rotation.x = -Math.PI / 2;
        this.rimMesh.position.y = 0.03;
        this.group.add(this.rimMesh);

        // 3. Orbiting Event Horizon Glow Ring
        const glowGeo = new THREE.RingGeometry(1.2, 1.45, 48);
        this.glowMat = new THREE.MeshBasicMaterial({
            color: 0xff007f,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.4
        });
        this.glowMesh = new THREE.Mesh(glowGeo, this.glowMat);
        this.glowMesh.rotation.x = -Math.PI / 2;
        this.glowMesh.position.y = 0.025;
        this.group.add(this.glowMesh);

        this.scene.add(this.group);
        this.updateScale();
    }

    updateScale() {
        this.voidDisk.scale.set(this.radius, this.radius, 1);
        this.rimMesh.scale.set(this.radius, this.radius, 1);
        this.glowMesh.scale.set(this.radius, this.radius, 1);
    }

    setTargetPosition(x, z) {
        // Clamp within city radius
        const dist = Math.hypot(x, z);
        const maxR = 41;
        if (dist > maxR) {
            const angle = Math.atan2(z, x);
            x = Math.cos(angle) * maxR;
            z = Math.sin(angle) * maxR;
        }
        this.targetPosition.x = x;
        this.targetPosition.z = z;
    }

    addXP(amount, onLevelUp) {
        if (this.level >= this.maxLevel) return;

        this.xp += amount;
        const nextThreshold = this.xpThresholds[this.level];

        if (this.xp >= nextThreshold) {
            this.level++;
            // Expand radius
            const levelRadii = [0, 1.25, 2.05, 3.25, 4.85, 6.85];
            this.targetRadius = levelRadii[this.level];

            // Change rim color with tier
            if (this.level === 2) this.rimMat.color.setHex(0x00f5ff);
            if (this.level === 3) this.rimMat.color.setHex(0xff007f);
            if (this.level === 4) this.rimMat.color.setHex(0xffea00);
            if (this.level === 5) this.rimMat.color.setHex(0xffffff);

            if (onLevelUp) onLevelUp(this.level, this.levelTitles[this.level]);
        }
    }

    getProgressRatio() {
        if (this.level >= this.maxLevel) return 1.0;
        const currentBase = this.xpThresholds[this.level - 1] || 0;
        const nextTarget = this.xpThresholds[this.level];
        return Math.min(1.0, Math.max(0.0, (this.xp - currentBase) / (nextTarget - currentBase)));
    }

    update(delta, elapsed, cityProps, onSwallowed) {
        // Smoothly follow finger/mouse target
        const lerpFactor = 1.0 - Math.exp(-this.moveSpeed * delta);
        this.position.x += (this.targetPosition.x - this.position.x) * lerpFactor;
        this.position.z += (this.targetPosition.z - this.position.z) * lerpFactor;
        this.group.position.set(this.position.x, 0, this.position.z);

        // Smoothly expand radius on level up
        if (Math.abs(this.targetRadius - this.radius) > 0.01) {
            this.radius += (this.targetRadius - this.radius) * (5.0 * delta);
            this.updateScale();
        }

        // Rotate accretion rings
        this.rimMesh.rotation.z += delta * 1.5;
        this.glowMesh.rotation.z -= delta * 2.2;

        // Pulse glow
        this.glowMat.opacity = 0.35 + Math.sin(elapsed * 6.0) * 0.15;

        // Physics Gravitational Ingestion Loop
        const hx = this.position.x;
        const hz = this.position.z;
        const r = this.radius;

        for (let i = 0; i < cityProps.length; i++) {
            const prop = cityProps[i];
            if (prop.isConsumed) continue;

            const px = prop.mesh.position.x;
            const pz = prop.mesh.position.z;
            const dx = hx - px;
            const dz = hz - pz;
            const dist = Math.hypot(dx, dz);

            // 1. Gravitational Attraction Field
            if (dist < r * 1.6) {
                const pullForce = (r * 1.6 - dist) * (5.5 / prop.weight) * delta;
                prop.mesh.position.x += (dx / Math.max(0.1, dist)) * pullForce;
                prop.mesh.position.z += (dz / Math.max(0.1, dist)) * pullForce;
            }

            // 2. Swallowing Check
            if (dist < r * 0.95) {
                const canSwallow = prop.size <= r * 1.18;

                if (canSwallow) {
                    prop.isFalling = true;
                } else if (!prop.isFalling) {
                    // Object too big! Wobble/tilt gently
                    prop.mesh.rotation.z = Math.sin(elapsed * 12) * 0.1;
                }
            }

            // 3. Falling Animation & Sinking into the Void
            if (prop.isFalling) {
                prop.velY -= 22.0 * delta; // Accelerated gravity
                prop.mesh.position.y += prop.velY * delta;

                // Spiral inwards towards hole center
                prop.mesh.position.x += (dx / Math.max(0.05, dist)) * 8.0 * delta;
                prop.mesh.position.z += (dz / Math.max(0.05, dist)) * 8.0 * delta;

                // Chaotic tumble rotation
                prop.mesh.rotation.x += prop.rotVel.x * delta;
                prop.mesh.rotation.y += prop.rotVel.y * delta;
                prop.mesh.rotation.z += prop.rotVel.z * delta;

                // Scale down into singularity point
                prop.mesh.scale.multiplyScalar(Math.max(0.05, 1.0 - 5.5 * delta));

                // Completely devoured
                if (prop.mesh.position.y < -3.2 || prop.mesh.scale.x < 0.08) {
                    prop.isConsumed = true;
                    this.scene.remove(prop.mesh);
                    if (onSwallowed) onSwallowed(prop);
                }
            }
        }
    }
}

window.VoidHole = VoidHole;
