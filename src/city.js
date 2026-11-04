// Cyberpunk Mini-City Generator with 200+ Interactive Physics Props
class CityBuilder {
    constructor(scene) {
        this.scene = scene;
        this.props = [];
        this.cityRadius = 45;

        this.initMaterials();
        this.createGround();
        this.populateCity();
    }

    initMaterials() {
        this.mats = {
            darkAsphalt: new THREE.MeshStandardMaterial({
                color: 0x090b10,
                roughness: 0.85,
                metalness: 0.15
            }),
            roadLine: new THREE.MeshBasicMaterial({ color: 0x00f5ff }),
            neonPink: new THREE.MeshStandardMaterial({
                color: 0xff007f,
                emissive: 0xff007f,
                emissiveIntensity: 0.8
            }),
            neonCyan: new THREE.MeshStandardMaterial({
                color: 0x00f5ff,
                emissive: 0x00f5ff,
                emissiveIntensity: 0.8
            }),
            neonOrange: new THREE.MeshStandardMaterial({
                color: 0xff8800,
                emissive: 0xff6600,
                emissiveIntensity: 0.7
            }),
            neonYellow: new THREE.MeshStandardMaterial({
                color: 0xffea00,
                emissive: 0xffcc00,
                emissiveIntensity: 0.6
            }),
            chrome: new THREE.MeshStandardMaterial({
                color: 0x4a5568,
                roughness: 0.3,
                metalness: 0.85
            }),
            darkBuilding: new THREE.MeshStandardMaterial({
                color: 0x141824,
                roughness: 0.7,
                metalness: 0.3
            }),
            litWindows: new THREE.MeshStandardMaterial({
                color: 0x00ffff,
                emissive: 0x00cccc,
                emissiveIntensity: 0.9
            })
        };
    }

    createGround() {
        // Dark metallic arena platform with glowing grid
        const groundGeo = new THREE.PlaneGeometry(100, 100);
        const ground = new THREE.Mesh(groundGeo, this.mats.darkAsphalt);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.01;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Grid lines overlay
        const grid = new THREE.GridHelper(100, 50, 0x00f5ff, 0x142036);
        grid.position.y = 0.01;
        this.scene.add(grid);

        // Outer boundary neon barrier ring
        const ringGeo = new THREE.RingGeometry(this.cityRadius - 0.4, this.cityRadius + 0.4, 64);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xff007f,
            side: THREE.DoubleSide
        });
        const boundaryRing = new THREE.Mesh(ringGeo, ringMat);
        boundaryRing.rotation.x = -Math.PI / 2;
        boundaryRing.position.y = 0.02;
        this.scene.add(boundaryRing);
    }

    addProp(mesh, size, weight, tier, points) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.scene.add(mesh);

        this.props.push({
            mesh: mesh,
            initialY: mesh.position.y,
            size: size,
            weight: weight,
            tier: tier,
            points: points,
            isFalling: false,
            isConsumed: false,
            velY: 0,
            rotVel: new THREE.Vector3(
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4
            )
        });
    }

    populateCity() {
        // 1. TIER 1 PROPS (Small: Traffic cones, gems, hydrants, trash bins)
        this.createCones(50);
        this.createGems(40);
        this.createHydrants(30);
        this.createTrashBins(35);

        // 2. TIER 2 PROPS (Medium: Cyber cars, palm trees, benches, streetlamps)
        this.createCyberCars(28);
        this.createPalmTrees(24);
        this.createBenches(20);
        this.createStreetLamps(18);

        // 3. TIER 3 PROPS (Large: Trucks, cyber kiosks, billboards)
        this.createCyberTrucks(12);
        this.createKiosks(12);
        this.createBillboards(10);

        // 4. TIER 4 PROPS (Colossal: Neon Skyscrapers)
        this.createSkyscrapers(8);
    }

    getRandomCoords(minR = 3, maxR = 40) {
        const angle = Math.random() * Math.PI * 2;
        const dist = minR + Math.random() * (maxR - minR);
        return {
            x: Math.cos(angle) * dist,
            z: Math.sin(angle) * dist
        };
    }

    // --- Tier 1 Constructors ---
    createCones(count) {
        const coneGeo = new THREE.ConeGeometry(0.25, 0.6, 8);
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(2, 38);
            const cone = new THREE.Mesh(coneGeo, this.mats.neonOrange);
            cone.position.set(x, 0.3, z);
            this.addProp(cone, 0.5, 0.5, 1, 50);
        }
    }

    createGems(count) {
        const gemGeo = new THREE.OctahedronGeometry(0.3, 0);
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(2, 40);
            const mat = (i % 2 === 0) ? this.mats.neonCyan : this.mats.neonPink;
            const gem = new THREE.Mesh(gemGeo, mat);
            gem.position.set(x, 0.35, z);
            gem.rotation.set(Math.random(), Math.random(), 0);
            this.addProp(gem, 0.55, 0.3, 1, 75);
        }
    }

    createHydrants(count) {
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(3, 40);
            const group = new THREE.Group();

            const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.6, 8), this.mats.neonPink);
            base.position.y = 0.3;
            group.add(base);

            const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), this.mats.neonPink);
            top.position.y = 0.6;
            group.add(top);

            group.position.set(x, 0, z);
            this.addProp(group, 0.6, 0.8, 1, 60);
        }
    }

    createTrashBins(count) {
        const binGeo = new THREE.CylinderGeometry(0.25, 0.22, 0.7, 8);
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(4, 40);
            const bin = new THREE.Mesh(binGeo, this.mats.chrome);
            bin.position.set(x, 0.35, z);
            this.addProp(bin, 0.65, 0.7, 1, 65);
        }
    }

    // --- Tier 2 Constructors ---
    createCyberCars(count) {
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(5, 38);
            const car = new THREE.Group();

            // Wedge body
            const bodyMat = (i % 3 === 0) ? this.mats.neonPink : ((i % 3 === 1) ? this.mats.neonCyan : this.mats.neonYellow);
            const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 2.2), bodyMat);
            body.position.y = 0.32;
            car.add(body);

            // Cabin glass
            const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 1.1), this.mats.chrome);
            cabin.position.set(0, 0.6, -0.15);
            car.add(cabin);

            // Glowing tail light
            const tail = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.05), this.mats.neonPink);
            tail.position.set(0, 0.35, 1.1);
            car.add(tail);

            car.position.set(x, 0, z);
            car.rotation.y = Math.random() * Math.PI * 2;
            this.addProp(car, 1.4, 2.5, 2, 250);
        }
    }

    createPalmTrees(count) {
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(4, 40);
            const tree = new THREE.Group();

            // Trunk
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 2.8, 6), this.mats.chrome);
            trunk.position.y = 1.4;
            tree.add(trunk);

            // Neon Fronds (Leaves)
            for (let f = 0; f < 5; f++) {
                const frond = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 1.6), this.mats.neonCyan);
                const angle = (f / 5) * Math.PI * 2;
                frond.position.set(Math.sin(angle) * 0.6, 2.7, Math.cos(angle) * 0.6);
                frond.rotation.set(0.3, angle, 0);
                tree.add(frond);
            }

            tree.position.set(x, 0, z);
            this.addProp(tree, 1.6, 2.0, 2, 200);
        }
    }

    createBenches(count) {
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(5, 38);
            const bench = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.6), this.mats.chrome);
            bench.position.set(x, 0.25, z);
            bench.rotation.y = Math.random() * Math.PI * 2;
            this.addProp(bench, 1.2, 1.5, 2, 180);
        }
    }

    createStreetLamps(count) {
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(6, 40);
            const lamp = new THREE.Group();

            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.4, 6), this.mats.chrome);
            pole.position.y = 1.7;
            lamp.add(pole);

            const lightHead = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 0.3), this.mats.neonCyan);
            lightHead.position.set(0.3, 3.4, 0);
            lamp.add(lightHead);

            lamp.position.set(x, 0, z);
            this.addProp(lamp, 1.5, 1.8, 2, 220);
        }
    }

    // --- Tier 3 Constructors ---
    createCyberTrucks(count) {
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(8, 36);
            const truck = new THREE.Group();

            const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.4), this.mats.darkBuilding);
            cabin.position.set(0, 0.8, -1.2);
            truck.add(cabin);

            const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, 2.6), this.mats.neonCyan);
            cargo.position.set(0, 1.1, 0.6);
            truck.add(cargo);

            truck.position.set(x, 0, z);
            truck.rotation.y = Math.random() * Math.PI * 2;
            this.addProp(truck, 2.6, 5.0, 3, 600);
        }
    }

    createKiosks(count) {
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(7, 36);
            const kiosk = new THREE.Group();

            const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 2.0), this.mats.darkBuilding);
            base.position.y = 0.9;
            kiosk.add(base);

            const neonRoof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 2.4), this.mats.neonPink);
            neonRoof.position.y = 1.9;
            kiosk.add(neonRoof);

            kiosk.position.set(x, 0, z);
            kiosk.rotation.y = Math.random() * Math.PI * 2;
            this.addProp(kiosk, 2.5, 4.5, 3, 750);
        }
    }

    createBillboards(count) {
        for (let i = 0; i < count; i++) {
            const { x, z } = this.getRandomCoords(9, 36);
            const billboard = new THREE.Group();

            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.0, 6), this.mats.chrome);
            post.position.y = 2.0;
            billboard.add(post);

            const screen = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 0.25), this.mats.neonPink);
            screen.position.y = 3.8;
            billboard.add(screen);

            billboard.position.set(x, 0, z);
            billboard.rotation.y = Math.random() * Math.PI * 2;
            this.addProp(billboard, 2.8, 4.0, 3, 850);
        }
    }

    // --- Tier 4 Constructors ---
    createSkyscrapers(count) {
        const heights = [7, 9, 11, 8, 12, 10, 13, 9];
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + 0.2;
            const dist = 24 + (i % 2) * 8;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;

            const h = heights[i % heights.length];
            const tower = new THREE.Group();

            const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(3.6, h, 3.6), this.mats.darkBuilding);
            mainBlock.position.y = h / 2;
            tower.add(mainBlock);

            // Glowing vertical light strips on corners
            const stripMat = (i % 2 === 0) ? this.mats.neonCyan : this.mats.neonPink;
            const strip1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, h, 0.15), stripMat);
            strip1.position.set(1.75, h / 2, 1.75);
            tower.add(strip1);

            const strip2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, h, 0.15), stripMat);
            strip2.position.set(-1.75, h / 2, -1.75);
            tower.add(strip2);

            // Top spire
            const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.3, 3.0, 6), this.mats.neonYellow);
            spire.position.y = h + 1.5;
            tower.add(spire);

            tower.position.set(x, 0, z);
            this.addProp(tower, 4.8, 12.0, 4, 3000);
        }
    }
}

window.CityBuilder = CityBuilder;
