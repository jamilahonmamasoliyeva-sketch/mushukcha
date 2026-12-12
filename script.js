// --- 1. OVOZ EFFEKTLARI ---
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playSound(kind) {
    try {
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        const now = audioCtx.currentTime;

        if (kind === 'fish') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(720, now);
            osc.frequency.exponentialRampToValueAtTime(1240, now + 0.12);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
            osc.start(now);
            osc.stop(now + 0.13);
        } else if (kind === 'jump') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(260, now);
            osc.frequency.exponentialRampToValueAtTime(560, now + 0.15);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.start(now);
            osc.stop(now + 0.16);
        } else if (kind === 'bump') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(190, now);
            osc.frequency.exponentialRampToValueAtTime(85, now + 0.18);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
            osc.start(now);
            osc.stop(now + 0.19);
        }
    } catch (e) {}
}

// --- 2. THREE.JS SAHNA ---
const container = document.getElementById('game-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7dd3fc);
scene.fog = new THREE.Fog(0x7dd3fc, 35, 115);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 150);
camera.position.set(0, 5.4, 9.5);
camera.lookAt(0, 1.6, -10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x4b5563, 0.9);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.85);
dirLight.position.set(16, 28, 16);
dirLight.castShadow = true;
scene.add(dirLight);

// --- 3. SHAHAR YO'LAKLARI VA BINOLAR ---
const LANES = [-2.5, 0, 2.5];

const roadMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 240),
    new THREE.MeshLambertMaterial({ color: 0x334155 })
);
roadMesh.rotation.x = -Math.PI / 2;
roadMesh.position.z = -85;
roadMesh.receiveShadow = true;
scene.add(roadMesh);

// Chetdagi yashil maysazorlar
const lawnMat = new THREE.MeshLambertMaterial({ color: 0x4ade80 });
[-18, 18].forEach(lx => {
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(25, 240), lawnMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(lx, -0.02, -85);
    scene.add(lawn);
});

// Yo'lak ajratuvchi chiziqlar
const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
[-1.25, 1.25].forEach(sx => {
    for (let z = 12; z > -150; z -= 8) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3.6), stripeMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(sx, 0.015, z);
        scene.add(stripe);
    }
});

// Harakatlanuvchi daraxtlar va binolar
const props = [];
const buildingColors = [0xfde68a, 0xbfdbfe, 0xfecdd3, 0xd9f99d, 0xe9d5ff];

for (let z = 12; z > -150; z -= 15) {
    [-9.5, 9.5].forEach(sideX => {
        const group = new THREE.Group();
        const bHeight = 8 + Math.random() * 10;
        const bMesh = new THREE.Mesh(
            new THREE.BoxGeometry(5.5, bHeight, 7.5),
            new THREE.MeshLambertMaterial({
                color: buildingColors[Math.floor(Math.random() * buildingColors.length)]
            })
        );
        bMesh.position.y = bHeight / 2;
        group.add(bMesh);

        group.position.set(sideX, 0, z);
        scene.add(group);
        props.push(group);
    });
}

// --- 4. MUSHUKCHA PERSONAJI ---
const catGroup = new THREE.Group();
scene.add(catGroup);

const catMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });
const creamMat = new THREE.MeshLambertMaterial({ color: 0xffedd5 });
const darkMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

const catBody = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 1.35), catMat);
catBody.position.y = 0.72;
catBody.castShadow = true;
catGroup.add(catBody);

const catHead = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.65, 0.68), catMat);
catHead.position.set(0, 1.25, -0.68);
catHead.castShadow = true;
catGroup.add(catHead);

// Quloqlar
[-0.24, 0.24].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 4), catMat);
    ear.position.set(ex, 1.72, -0.68);
    catGroup.add(ear);
});

// Ko'zlar
[-0.17, 0.17].forEach(eyeX => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.06), darkMat);
    eye.position.set(eyeX, 1.3, -1.03);
    catGroup.add(eye);
});

// Dum
const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.75), creamMat);
tail.position.set(0, 1.05, 0.92);
tail.rotation.x = 0.55;
catGroup.add(tail);

// Panjalar
const paws = [];
[
    [-0.25, 0.25, -0.45],
    [0.25, 0.25, -0.45],
    [-0.25, 0.25, 0.45],
    [0.25, 0.25, 0.45]
].forEach(([px, py, pz]) => {
    const paw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.5, 0.22), creamMat);
    paw.position.set(px, py, pz);
    catGroup.add(paw);
    paws.push(paw);
});

// --- 5. TO'SIQLAR VA BALIQLAR ---
let obstacles = [];
let fishes = [];
let spawnDistance = 0;

function spawnObstacle(laneIdx, zPos) {
    const isBench = Math.random() < 0.5;
    const group = new THREE.Group();

    if (isBench) {
        // Park skameykasi
        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(1.7, 0.2, 0.75),
            new THREE.MeshLambertMaterial({ color: 0x92400e })
        );
        seat.position.y = 0.65;
        group.add(seat);

        const back = new THREE.Mesh(
            new THREE.BoxGeometry(1.7, 0.55, 0.15),
            new THREE.MeshLambertMaterial({ color: 0xb45309 })
        );
        back.position.set(0, 1.0, 0.3);
        group.add(back);

        [-0.65, 0.65].forEach(lx => {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 0.65, 0.65),
                new THREE.MeshLambertMaterial({ color: 0x334155 })
            );
            leg.position.set(lx, 0.32, 0);
            group.add(leg);
        });
    } else {
        // Yog'och quti
        const box = new THREE.Mesh(
            new THREE.BoxGeometry(1.35, 1.05, 1.35),
            new THREE.MeshLambertMaterial({ color: 0xd97706 })
        );
        box.position.y = 0.525;
        group.add(box);
    }

    group.position.set(LANES[laneIdx], 0, zPos);
    scene.add(group);

    obstacles.push({
        mesh: group,
        lane: laneIdx,
        height: isBench ? 1.15 : 1.05,
        halfLen: isBench ? 0.55 : 0.72,
        hitCooldown: 0
    });
}

function spawnFishRow(laneIdx, startZ, count, yPos = 0.9) {
    const fishMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.25
    });
    for (let i = 0; i < count; i++) {
        const fishGroup = new THREE.Group();
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.75, 8), fishMat);
        body.rotation.x = -Math.PI / 2;
        fishGroup.add(body);

        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 6), fishMat);
        fin.rotation.x = Math.PI / 2;
        fin.position.z = 0.45;
        fishGroup.add(fin);

        fishGroup.position.set(LANES[laneIdx], yPos, startZ - i * 2.1);
        scene.add(fishGroup);
        fishes.push(fishGroup);
    }
}

function spawnSegment() {
    const zBase = -105;
    const order = [0, 1, 2].sort(() => Math.random() - 0.5);

    // Kamida bitta yo'lakni bo'sh qoldiramiz
    spawnObstacle(order[0], zBase);
    spawnFishRow(order[0], zBase + 1.5, 3, 1.85);

    if (Math.random() < 0.55) {
        spawnObstacle(order[1], zBase - 6);
    }
    spawnFishRow(order[2], zBase + 3, 4, 0.85);
}

// --- 6. O'YIN HOLATI VA BOSHQARUV ---
let gameRunning = false;
let fishCount = 0;
let score = 0;
let bestScore = parseInt(localStorage.getItem('cat_city_best') || '0', 10);
let timeLeft = 60.0;
let runSpeed = 20;
let stepAnim = 0;

const catState = {
    lane: 1,
    x: 0,
    y: 0,
    vy: 0,
    isJumping: false
};

const startScreen = document.getElementById('start-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const hud = document.getElementById('hud');
const fishVal = document.getElementById('fish-val');
const scoreVal = document.getElementById('score-val');
const timerVal = document.getElementById('timer-val');
const bestStartEl = document.getElementById('best-score-start');
const bestEndEl = document.getElementById('best-score-end');

bestStartEl.textContent = bestScore;

function goLeft() {
    if (gameRunning && catState.lane > 0) catState.lane--;
}

function goRight() {
    if (gameRunning && catState.lane < 2) catState.lane++;
}

function doJump() {
    if (gameRunning && !catState.isJumping) {
        catState.vy = 13.2;
        catState.isJumping = true;
        playSound('jump');
    }
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') goLeft();
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') goRight();
    else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') doJump();
});

// Mobil tugmalar
function bindBtn(id, fn) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); fn(); });
}
bindBtn('btn-left', goLeft);
bindBtn('btn-right', goRight);
bindBtn('btn-jump', doJump);

function clearObjects() {
    obstacles.forEach(o => scene.remove(o.mesh));
    fishes.forEach(f => scene.remove(f));
    obstacles = [];
    fishes = [];
}

function startGame() {
    clearObjects();
    fishCount = 0;
    score = 0;
    timeLeft = 60.0;
    runSpeed = 20;
    spawnDistance = 0;

    catState.lane = 1;
    catState.x = 0;
    catState.y = 0;
    catState.vy = 0;
    catState.isJumping = false;
    catGroup.position.set(0, 0, 0);

    fishVal.textContent = '0';
    scoreVal.textContent = '0';
    timerVal.textContent = '60.0s';

    startScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    gameRunning = true;
}

function finishGame() {
    gameRunning = false;
    const finalInt = Math.floor(score);
    if (finalInt > bestScore) {
        bestScore = finalInt;
        localStorage.setItem('cat_city_best', bestScore.toString());
    }
    document.getElementById('final-fish').textContent = fishCount;
    document.getElementById('final-score').textContent = finalInt;
    bestEndEl.textContent = bestScore;
    bestStartEl.textContent = bestScore;

    hud.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');
}

document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);

// --- 7. ASOSIY O'YIN SIKLI ---
let prevTime = performance.now();

function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - prevTime) / 1000, 0.05);
    prevTime = now;

    if (gameRunning) {
        timeLeft -= dt;
        timerVal.textContent = Math.max(0, timeLeft).toFixed(1) + 's';

        runSpeed = Math.min(36, runSpeed + dt * 0.25);
        score += runSpeed * dt * 0.5;
        scoreVal.textContent = Math.floor(score);

        // Yo'lak bo'ylab harakat
        const targetX = LANES[catState.lane];
        catState.x += (targetX - catState.x) * Math.min(1, dt * 14);
        catGroup.position.x = catState.x;

        // Sakrash fizikasi
        if (catState.isJumping) {
            catState.y += catState.vy * dt;
            catState.vy -= 34 * dt;
            if (catState.y <= 0) {
                catState.y = 0;
                catState.vy = 0;
                catState.isJumping = false;
            }
        }
        catGroup.position.y = catState.y;

        // Panjalar va dum animatsiyasi
        stepAnim += dt * (runSpeed * 0.75);
        paws[0].rotation.x = Math.sin(stepAnim) * 0.7;
        paws[1].rotation.x = -Math.sin(stepAnim) * 0.7;
        paws[2].rotation.x = -Math.sin(stepAnim) * 0.7;
        paws[3].rotation.x = Math.sin(stepAnim) * 0.7;
        tail.rotation.z = Math.sin(stepAnim * 0.8) * 0.35;

        // Shahar binolarini harakatlantirish
        props.forEach(p => {
            p.position.z += runSpeed * dt;
            if (p.position.z > 20) p.position.z -= 165;
        });

        // Yangi segment yaratish
        spawnDistance += runSpeed * dt;
        if (spawnDistance >= 22) {
            spawnDistance = 0;
            spawnSegment();
        }

        // To'siqlar bilan tekshiruv
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.mesh.position.z += runSpeed * dt;
            if (obs.hitCooldown > 0) obs.hitCooldown -= dt;

            const dx = Math.abs(obs.mesh.position.x - catState.x);
            const dz = Math.abs(obs.mesh.position.z);

            if (dx < 0.95 && dz < obs.halfLen + 0.45 && catState.y < obs.height - 0.15 && obs.hitCooldown <= 0) {
                obs.hitCooldown = 0.8;
                score = Math.max(0, score - 25);
                scoreVal.textContent = Math.floor(score);
                playSound('bump');
            }

            if (obs.mesh.position.z > 16) {
                scene.remove(obs.mesh);
                obstacles.splice(i, 1);
            }
        }

        // Baliqlarni yig'ish
        for (let i = fishes.length - 1; i >= 0; i--) {
            const f = fishes[i];
            f.position.z += runSpeed * dt;
            f.rotation.y += dt * 3;

            const dx = Math.abs(f.position.x - catState.x);
            const dy = Math.abs(f.position.y - (catState.y + 0.8));
            const dz = Math.abs(f.position.z);

            if (dx < 1.05 && dy < 1.15 && dz < 1.05) {
                fishCount++;
                score += 20;
                fishVal.textContent = fishCount;
                scoreVal.textContent = Math.floor(score);
                playSound('fish');
                scene.remove(f);
                fishes.splice(i, 1);
                continue;
            }

            if (f.position.z > 15) {
                scene.remove(f);
                fishes.splice(i, 1);
            }
        }

        camera.position.x += (catState.x * 0.4 - camera.position.x) * dt * 8;

        if (timeLeft <= 0) {
            finishGame();
        }
    }

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

requestAnimationFrame(animate);
