import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const mount = document.querySelector("#world");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bbdb4);
scene.fog = new THREE.Fog(0x9bbdb4, 28, 72);

const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 120);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff4ee, 0x526447, 2.1));
const sunlight = new THREE.DirectionalLight(0xffe6b5, 3.2);
sunlight.position.set(-12, 24, 9);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -34;
sunlight.shadow.camera.right = 34;
sunlight.shadow.camera.top = 34;
sunlight.shadow.camera.bottom = -34;
scene.add(sunlight);

const materials = {
  grass: new THREE.MeshStandardMaterial({ color: 0x66865a, roughness: 1 }),
  path: new THREE.MeshStandardMaterial({ color: 0xb9a878, roughness: 1 }),
  bark: new THREE.MeshStandardMaterial({ color: 0x684a35, roughness: 1 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x41694a, roughness: 1 }),
  leafLight: new THREE.MeshStandardMaterial({ color: 0x648354, roughness: 1 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x858d7f, roughness: 1 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xe9c575, metalness: 0.45, roughness: 0.35 }),
  crystal: new THREE.MeshStandardMaterial({ color: 0x7ce5ee, emissive: 0x29b9cf, emissiveIntensity: 1.5, metalness: 0.25, roughness: 0.2 }),
  playerCloth: new THREE.MeshStandardMaterial({ color: 0x526da1, roughness: 0.8 }),
  playerTrim: new THREE.MeshStandardMaterial({ color: 0xe5bd73, roughness: 0.55 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xf0c9a1, roughness: 0.8 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xd7e3e5, metalness: 0.7, roughness: 0.24 }),
  slime: new THREE.MeshStandardMaterial({ color: 0x8bcf78, roughness: 0.42 }),
  slimeDark: new THREE.MeshStandardMaterial({ color: 0x4e8d55, roughness: 0.65 }),
  eye: new THREE.MeshStandardMaterial({ color: 0x24352f, roughness: 0.35 })
};

const ground = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), materials.grass);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

function box(parent, size, material, position, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createTree(x, z, scale = 1, light = false) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.25, 1.6, 7), materials.bark);
  trunk.position.y = 0.8;
  trunk.castShadow = true;
  tree.add(trunk);
  const crownMat = light ? materials.leafLight : materials.leaf;
  for (const [y, radius] of [[1.65, 1.05], [2.35, 0.78], [2.9, 0.5]]) {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), crownMat);
    crown.position.set(0, y, 0);
    crown.castShadow = true;
    crown.receiveShadow = true;
    tree.add(crown);
  }
  scene.add(tree);
}

function createRock(x, z, scale = 1) {
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 * scale, 0), materials.stone);
  rock.position.set(x, 0.32 * scale, z);
  rock.rotation.set(0.15, x * 0.31, 0.2);
  rock.scale.y = 0.7;
  rock.castShadow = true;
  rock.receiveShadow = true;
  scene.add(rock);
}

// A pale trail leads from the clearing to the shrine.
const trail = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 31), materials.path);
trail.rotation.x = -Math.PI / 2;
trail.position.set(0, -0.035, -7);
trail.receiveShadow = true;
scene.add(trail);

const random = (() => {
  let seed = 19371;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
})();

for (let i = 0; i < 92; i++) {
  const x = random() * 58 - 29;
  const z = random() * 58 - 29;
  if ((Math.abs(x) < 4.2 && z > -24 && z < 12) || Math.hypot(x, z - 7) < 4.2) continue;
  if (random() < 0.7) createTree(x, z, 0.72 + random() * 0.58, random() > 0.55);
  else createRock(x, z, 0.65 + random() * 0.85);
}

// Shrine at the end of the trail.
const shrine = new THREE.Group();
shrine.position.set(0, 0, -19);
scene.add(shrine);
const shrineBase = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.4, 0.55, 10), materials.stone);
shrineBase.position.y = 0.12;
shrineBase.castShadow = true;
shrineBase.receiveShadow = true;
shrine.add(shrineBase);
const innerBase = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 0.3, 10), materials.gold);
innerBase.position.y = 0.52;
innerBase.castShadow = true;
shrine.add(innerBase);
for (const x of [-1.6, 1.6]) {
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.34, 3.25, 8), materials.stone);
  pillar.position.set(x, 2.1, 0);
  pillar.castShadow = true;
  shrine.add(pillar);
  const capital = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.85), materials.gold);
  capital.position.set(x, 3.82, 0);
  capital.castShadow = true;
  shrine.add(capital);
}
const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.4, 0.85), materials.stone);
lintel.position.set(0, 4.05, 0);
lintel.castShadow = true;
shrine.add(lintel);
const shrineLight = new THREE.PointLight(0x66e8f4, 0, 9);
shrineLight.position.set(0, 2.1, 0);
shrine.add(shrineLight);
const altarCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.65), materials.crystal);
altarCrystal.position.set(0, 1.55, 0);
altarCrystal.visible = false;
altarCrystal.castShadow = true;
shrine.add(altarCrystal);

// A small guide marks the starting clearing.
const guide = new THREE.Group();
guide.position.set(-3.2, 0, 7);
scene.add(guide);
const guideBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.8, 4, 8), new THREE.MeshStandardMaterial({ color: 0xb66e53 }));
guideBody.position.y = 0.83;
guideBody.castShadow = true;
guide.add(guideBody);
const guideHead = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), materials.skin);
guideHead.position.y = 1.55;
guideHead.castShadow = true;
guide.add(guideHead);

const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0, 8);
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.72, 5, 10), materials.playerCloth);
body.position.y = 0.95;
body.castShadow = true;
body.receiveShadow = true;
player.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 12), materials.skin);
head.position.y = 1.72;
head.castShadow = true;
player.add(head);
const cape = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.78, 0.12), new THREE.MeshStandardMaterial({ color: 0x8a4c4a, roughness: 0.8 }));
cape.position.set(0, 0.96, 0.34);
cape.castShadow = true;
player.add(cape);
const sword = new THREE.Group();
sword.position.set(0.45, 1.08, -0.05);
player.add(sword);
const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.72, 0.1), materials.steel);
blade.position.y = 0.45;
blade.castShadow = true;
sword.add(blade);
const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.15), materials.gold);
guard.position.y = 0.12;
sword.add(guard);
const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.35, 7), materials.bark);
grip.position.y = -0.09;
sword.add(grip);

const crystals = [];
for (const [x, z] of [[-8, 3], [8, 1], [-9, -9], [9, -11], [0, -14], [-13, 8], [14, -3]]) {
  const group = new THREE.Group();
  group.position.set(x, 0.9, z);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), materials.crystal);
  gem.castShadow = true;
  group.add(gem);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.035, 6, 24), new THREE.MeshBasicMaterial({ color: 0x8cf5f4, transparent: true, opacity: 0.72 }));
  halo.rotation.x = Math.PI / 2;
  group.add(halo);
  const light = new THREE.PointLight(0x5ad9e3, 0.75, 4);
  light.position.y = -0.1;
  group.add(light);
  scene.add(group);
  crystals.push({ group, gem, baseY: 0.9, collected: false });
}

const enemies = [];
function createSlime(x, z, strong = false) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const mat = strong ? new THREE.MeshStandardMaterial({ color: 0xd58b63, roughness: 0.42 }) : materials.slime;
  const size = strong ? 0.68 : 0.52;
  const blob = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), mat);
  blob.scale.y = 0.8;
  blob.position.y = size * 0.65;
  blob.castShadow = true;
  blob.receiveShadow = true;
  group.add(blob);
  const eyeLeft = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), materials.eye);
  eyeLeft.position.set(-0.15 * (size / 0.52), blob.position.y + 0.08, -size * 0.83);
  const eyeRight = eyeLeft.clone();
  eyeRight.position.x *= -1;
  group.add(eyeLeft, eyeRight);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(size * 0.9, 16), new THREE.MeshBasicMaterial({ color: 0x263328, transparent: true, opacity: 0.22 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);
  scene.add(group);
  enemies.push({ group, blob, material: mat, hp: strong ? 3 : 2, maxHp: strong ? 3 : 2, speed: strong ? 1.35 : 1.65, attackWait: random() * 0.8, phase: random() * 6, strong, alive: true });
}

createSlime(-7, -2);
createSlime(7, -6);
createSlime(-12, -14);
createSlime(11, -17);
createSlime(3, 1);
createSlime(15, 8, true);

const state = { started: false, health: 100, maxHealth: 100, xp: 0, level: 1, potions: 3, collected: 0, defeated: 0, attackCooldown: 0, attackAnim: 0, invulnerable: 0, won: false };
const rhythm = { active: false, starting: false, target: null, notes: [], window: 0.2, hits: 0, statusUntil: 0 };
const keys = new Set();
const clock = new THREE.Clock();
let toastTimeout;
let cameraAngle = 0;
let cameraDistance = 17;
let dragging = false;
let previousPointerX = 0;
let audioContext;

const ui = {
  start: document.querySelector("#start-screen"),
  end: document.querySelector("#end-screen"),
  questTitle: document.querySelector("#quest-title"),
  crystalCount: document.querySelector("#crystal-count"),
  slimeCount: document.querySelector("#slime-count"),
  healthText: document.querySelector("#health-text"),
  healthBar: document.querySelector("#health-bar"),
  xpText: document.querySelector("#xp-text"),
  xpBar: document.querySelector("#xp-bar"),
  level: document.querySelector("#level"),
  potionCount: document.querySelector("#potion-count"),
  toast: document.querySelector("#toast"),
  hint: document.querySelector("#interaction-hint"),
  rhythmPanel: document.querySelector("#rhythm-panel"),
  rhythmStatus: document.querySelector("#rhythm-status"),
  rhythmProgress: document.querySelector("#rhythm-progress"),
  rhythmSteps: [...document.querySelectorAll(".rhythm-step")]
};

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => ui.toast.classList.remove("visible"), 1800);
}

function updateHud() {
  ui.crystalCount.textContent = `${state.collected} / 5`;
  ui.slimeCount.textContent = `${state.defeated} / 4`;
  ui.healthText.textContent = `${Math.ceil(state.health)} / ${state.maxHealth}`;
  ui.healthBar.style.width = `${Math.max(0, state.health / state.maxHealth) * 100}%`;
  ui.xpText.textContent = `${state.xp} / 100 XP`;
  ui.xpBar.style.width = `${state.xp}%`;
  ui.level.textContent = `Lv. ${state.level}`;
  ui.potionCount.textContent = state.potions;
  ui.questTitle.textContent = state.collected >= 5 && state.defeated >= 4 ? "달빛 제단으로 향하기" : "달빛 제단을 깨워라";
}

function resize() {
  const width = mount.clientWidth;
  const height = mount.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
window.addEventListener("resize", resize);
resize();

function playTone(frequency, startAt, duration, volume, type) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.02);
}

function playNoise(startAt, duration, volume, cutoff) {
  const length = Math.ceil(audioContext.sampleRate * duration);
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < length; index++) samples[index] = Math.random() * 2 - 1;

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  source.buffer = buffer;
  filter.type = cutoff > 3000 ? "highpass" : "bandpass";
  filter.frequency.setValueAtTime(cutoff, startAt);
  gain.gain.setValueAtTime(volume, startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  source.start(startAt);
  source.stop(startAt + duration + 0.02);
}

function playKick(startAt) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(125, startAt);
  oscillator.frequency.exponentialRampToValueAtTime(45, startAt + 0.14);
  gain.gain.setValueAtTime(0.16, startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.2);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + 0.22);
}

function playRhythmSong(notes, beat) {
  const bassLine = [130.81, 98, 110, 87.31];
  const chords = [
    [261.63, 329.63, 392],
    [196, 246.94, 293.66],
    [220, 261.63, 329.63],
    [174.61, 220, 261.63]
  ];

  playTone(392, notes[0].time - 0.42, 0.16, 0.045, "sine");
  notes.forEach((note, index) => {
    const time = note.time;
    playTone(note.lane === 0 ? 523.25 : 659.25, time, 0.22, 0.09, "triangle");
    playTone(bassLine[index], time, beat * 0.8, 0.055, "sine");
    chords[index].forEach(frequency => playTone(frequency, time, beat * 0.72, 0.018, "triangle"));
    if (index % 2 === 0) playKick(time);
    else playNoise(time, 0.16, 0.075, 1800);
    playNoise(time + beat * 0.5, 0.055, 0.025, 6500);
  });
}

function setRhythmStatus(message, hold = 0) {
  ui.rhythmStatus.textContent = message;
  rhythm.statusUntil = audioContext.currentTime + hold;
}

async function beginAttack() {
  if (!state.started || state.attackCooldown > 0 || state.won || rhythm.active || rhythm.starting) return;
  const target = enemies
    .filter(enemy => enemy.alive && Math.hypot(enemy.group.position.x - player.position.x, enemy.group.position.z - player.position.z) < 3.2)
    .sort((a, b) => a.group.position.distanceTo(player.position) - b.group.position.distanceTo(player.position))[0];
  if (!target) {
    showToast("슬라임 가까이에서 Space를 눌러 공격하세요.");
    return;
  }

  rhythm.starting = true;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    rhythm.starting = false;
    showToast("이 브라우저는 리듬 공격의 오디오를 지원하지 않아요.");
    return;
  }
  try {
    audioContext ??= new AudioContextClass();
    if (audioContext.state === "suspended") await audioContext.resume();
  } catch (error) {
    rhythm.starting = false;
    console.error("Could not start rhythm audio:", error);
    showToast("리듬 사운드를 시작할 수 없어요. 브라우저 설정을 확인해 주세요.");
    return;
  }

  const patterns = [[0, 1, 1, 0], [1, 0, 0, 1], [0, 0, 1, 1], [1, 1, 0, 1]];
  const pattern = patterns[Math.floor(Math.random() * patterns.length)];
  const beat = 60 / 104;
  const firstBeat = audioContext.currentTime + 0.9;
  rhythm.target = target;
  rhythm.hits = 0;
  rhythm.notes = pattern.map((lane, index) => ({ lane, time: firstBeat + index * beat, judged: false, hit: false }));
  rhythm.starting = false;
  rhythm.active = true;
  state.attackCooldown = beat * 5;
  document.querySelector("#game").classList.add("rhythm-active");
  ui.rhythmPanel.classList.remove("hidden");
  ui.rhythmSteps.forEach((step, index) => {
    step.textContent = pattern[index] === 0 ? "J" : "K";
    step.className = "rhythm-step";
  });
  ui.rhythmProgress.style.width = "0%";
  setRhythmStatus("순서를 확인하고 첫 박자를 기다리세요");
  moveTarget = null;
  moveMarker.visible = false;
  playRhythmSong(rhythm.notes, beat);
}

function submitRhythmInput(lane) {
  if (!rhythm.active) return;
  const note = rhythm.notes.find(item => !item.judged);
  if (!note) return;

  const offset = audioContext.currentTime - note.time;
  if (offset < -rhythm.window) {
    setRhythmStatus("박자가 시작되면 눌러요", 0.25);
    return;
  }
  if (offset > rhythm.window) return;

  note.judged = true;
  const step = ui.rhythmSteps[rhythm.notes.indexOf(note)];
  if (lane === note.lane) {
    note.hit = true;
    rhythm.hits += 1;
    step.classList.add("hit");
    setRhythmStatus(Math.abs(offset) < 0.1 ? "완벽한 박자!" : "좋아요!", 0.35);
  } else {
    step.classList.add("miss");
    setRhythmStatus("다른 버튼이에요!", 0.35);
  }
}

function damageEnemy(target, damage) {
  if (!target?.alive || damage <= 0) return;
  target.hp -= damage;
  target.blob.material = materials.playerTrim;
  setTimeout(() => { if (target.alive) target.blob.material = target.material; }, 140);
  state.attackAnim = 0.24;
  sword.rotation.z = -1.65;

  if (target.hp <= 0) {
    target.alive = false;
    scene.remove(target.group);
    state.defeated += 1;
    state.xp += 35;
    if (state.xp >= 100) {
      state.xp -= 100;
      state.level += 1;
      state.maxHealth += 15;
      state.health = state.maxHealth;
      showToast(`레벨 업! Lv. ${state.level} — 생명력이 회복됐어요.`);
    } else {
      showToast(`리듬 성공! 슬라임 처치 +35 XP`);
    }
    updateHud();
  } else {
    showToast(`리듬 성공 ${damage}/4! 슬라임에게 ${damage} 피해`);
  }
}

function updateRhythm() {
  if (!rhythm.active) return;
  const now = audioContext.currentTime;
  rhythm.notes.forEach((note, index) => {
    if (!note.judged && now > note.time + rhythm.window) {
      note.judged = true;
      ui.rhythmSteps[index].classList.add("miss");
      if (rhythm.statusUntil <= now) setRhythmStatus("박자를 놓쳤어요", 0.3);
    }
  });

  const nextIndex = rhythm.notes.findIndex(note => !note.judged);
  if (nextIndex >= 0) {
    const nextNote = rhythm.notes[nextIndex];
    ui.rhythmSteps.forEach((step, index) => step.classList.toggle("current", index === nextIndex));
    if (now >= nextNote.time - rhythm.window && rhythm.statusUntil <= now) {
      setRhythmStatus(`지금 ${nextNote.lane === 0 ? "J" : "K"}!`);
    }
  }

  const first = rhythm.notes[0].time;
  const last = rhythm.notes[rhythm.notes.length - 1].time;
  ui.rhythmProgress.style.width = `${THREE.MathUtils.clamp((now - first) / (last - first + 0.45), 0, 1) * 100}%`;
  if (rhythm.notes.every(note => note.judged)) {
    const target = rhythm.target;
    const hits = rhythm.hits;
    rhythm.active = false;
    rhythm.target = null;
    ui.rhythmPanel.classList.add("hidden");
    document.querySelector("#game").classList.remove("rhythm-active");
    if (hits > 0) damageEnemy(target, hits);
    else showToast("박자를 놓쳤어요. 공격이 빗나갔습니다.");
  }
}

function usePotion() {
  if (!state.started || state.won) return;
  if (!state.potions) {
    showToast("회복 물약이 없어요.");
    return;
  }
  if (state.health >= state.maxHealth) {
    showToast("생명력이 이미 가득 차 있어요.");
    return;
  }
  state.potions -= 1;
  state.health = Math.min(state.maxHealth, state.health + 40);
  updateHud();
  showToast("회복 물약을 사용했어요. 생명력 +40");
}

function interact() {
  if (!state.started || state.won) return;
  if (Math.hypot(player.position.x - guide.position.x, player.position.z - guide.position.z) < 2.2) {
    showToast("숲지기: 조각 5개와 슬라임 4마리를 찾아 제단을 깨워줘!");
    return;
  }
  if (Math.hypot(player.position.x - shrine.position.x, player.position.z - shrine.position.z) < 4.1) {
    if (state.collected >= 5 && state.defeated >= 4) {
      state.won = true;
      altarCrystal.visible = true;
      shrineLight.intensity = 5;
      ui.end.classList.remove("hidden");
    } else {
      showToast(`아직 부족해요 — 달빛 조각 ${Math.min(state.collected, 5)}/5, 슬라임 ${Math.min(state.defeated, 4)}/4`);
    }
    return;
  }
  showToast("조사할 대상이 가까이 없어요.");
}

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) event.preventDefault();
  keys.add(key);
  if (rhythm.active && (key === "j" || key === "k")) {
    if (!event.repeat) submitRhythmInput(key === "j" ? 0 : 1);
    return;
  }
  if (key === " " && !event.repeat) beginAttack();
  if (key === "f" && !event.repeat) usePotion();
  if (key === "e" && !event.repeat) interact();
});
window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());
document.querySelectorAll(".rhythm-button").forEach(button => {
  button.addEventListener("click", () => submitRhythmInput(Number(button.dataset.lane)));
});

renderer.domElement.addEventListener("pointerdown", event => {
  if (event.button === 2) {
    event.preventDefault();
    if (!state.started || state.won || rhythm.active) return;
    pointerPosition.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(pointerPosition, camera);
    if (!raycaster.ray.intersectPlane(movementPlane, moveTarget)) return;
    moveTarget.x = THREE.MathUtils.clamp(moveTarget.x, -27, 27);
    moveTarget.z = THREE.MathUtils.clamp(moveTarget.z, -27, 27);
    moveMarker.position.set(moveTarget.x, 0.015, moveTarget.z);
    moveMarker.visible = true;
    return;
  }
  if (event.button !== 0 || !state.started) return;
  dragging = true;
  previousPointerX = event.clientX;
  renderer.domElement.setPointerCapture(event.pointerId);
});
renderer.domElement.addEventListener("contextmenu", event => event.preventDefault());
renderer.domElement.addEventListener("pointermove", event => {
  if (!dragging) return;
  cameraAngle -= (event.clientX - previousPointerX) * 0.006;
  previousPointerX = event.clientX;
});
renderer.domElement.addEventListener("pointerup", () => { dragging = false; });
renderer.domElement.addEventListener("wheel", event => {
  cameraDistance = THREE.MathUtils.clamp(cameraDistance + event.deltaY * 0.012, 11, 23);
}, { passive: true });

document.querySelector("#start-button").addEventListener("click", () => {
  state.started = true;
  ui.start.classList.add("hidden");
  showToast("숲지기에게 다가가 E 키로 이야기를 들어보세요.");
});
document.querySelector("#restart-button").addEventListener("click", () => window.location.reload());

const moveDirection = new THREE.Vector3();
const cameraTarget = new THREE.Vector3();
const cameraPosition = new THREE.Vector3();
const moveTarget = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
const pointerPosition = new THREE.Vector2();
const movementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const moveMarker = new THREE.Mesh(
  new THREE.RingGeometry(0.28, 0.4, 24),
  new THREE.MeshBasicMaterial({ color: 0xf1d495, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
);
moveMarker.rotation.x = -Math.PI / 2;
moveMarker.visible = false;
scene.add(moveMarker);
let elapsed = 0;

function update(delta) {
  elapsed += delta;
  state.attackCooldown = Math.max(0, state.attackCooldown - delta);
  state.invulnerable = Math.max(0, state.invulnerable - delta);
  updateRhythm();
  if (state.attackAnim > 0) {
    state.attackAnim -= delta;
    if (state.attackAnim <= 0) sword.rotation.z = 0;
  }

  if (state.started && !state.won) {
    if (!rhythm.active && !rhythm.starting) {
      moveDirection.set(0, 0, 0);
      if (keys.has("w") || keys.has("arrowup")) moveDirection.z -= 1;
      if (keys.has("s") || keys.has("arrowdown")) moveDirection.z += 1;
      if (keys.has("a") || keys.has("arrowleft")) moveDirection.x -= 1;
      if (keys.has("d") || keys.has("arrowright")) moveDirection.x += 1;
      if (moveDirection.lengthSq() > 0) {
        moveTarget.set(0, 0, 0);
        moveMarker.visible = false;
        moveDirection.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraAngle);
      } else if (moveMarker.visible) {
        const dx = moveTarget.x - player.position.x;
        const dz = moveTarget.z - player.position.z;
        const distance = Math.hypot(dx, dz);
        if (distance < 0.24) {
          moveMarker.visible = false;
        } else {
          moveDirection.set(dx / distance, 0, dz / distance);
        }
      }
      if (moveDirection.lengthSq() > 0) {
        const remainingDistance = moveMarker.visible
          ? Math.hypot(moveTarget.x - player.position.x, moveTarget.z - player.position.z)
          : Infinity;
        player.position.addScaledVector(moveDirection, Math.min(5.2 * delta, remainingDistance));
        player.position.x = THREE.MathUtils.clamp(player.position.x, -27, 27);
        player.position.z = THREE.MathUtils.clamp(player.position.z, -27, 27);
        player.rotation.y = Math.atan2(moveDirection.x, moveDirection.z);
        body.position.y = 0.95 + Math.sin(elapsed * 13) * 0.035;
        if (moveMarker.visible && remainingDistance < 0.24) moveMarker.visible = false;
      } else {
        body.position.y = THREE.MathUtils.lerp(body.position.y, 0.95, 0.12);
      }
    }

    for (const crystal of crystals) {
      if (crystal.collected) continue;
      crystal.gem.rotation.y += delta * 1.2;
      crystal.group.position.y = crystal.baseY + Math.sin(elapsed * 2.3 + crystal.group.position.x) * 0.14;
      if (Math.hypot(crystal.group.position.x - player.position.x, crystal.group.position.z - player.position.z) < 1.25) {
        crystal.collected = true;
        scene.remove(crystal.group);
        state.collected += 1;
        updateHud();
        showToast(`달빛 조각을 얻었어요! (${state.collected}/5)`);
      }
    }

    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      enemy.attackWait -= delta;
      enemy.blob.position.y = (enemy.strong ? 0.44 : 0.34) + Math.abs(Math.sin(elapsed * 3 + enemy.phase)) * 0.12;
      enemy.blob.scale.y = 0.8 + Math.sin(elapsed * 3 + enemy.phase) * 0.04;
      const dx = player.position.x - enemy.group.position.x;
      const dz = player.position.z - enemy.group.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance < 12 && distance > 1.55) {
        enemy.group.position.x += (dx / distance) * enemy.speed * delta;
        enemy.group.position.z += (dz / distance) * enemy.speed * delta;
        enemy.group.rotation.y = Math.atan2(dx, dz);
      } else if (distance <= 1.55 && enemy.attackWait <= 0) {
        enemy.attackWait = 1.25;
        if (state.invulnerable <= 0) {
          state.health = Math.max(0, state.health - (enemy.strong ? 14 : 9));
          state.invulnerable = 0.65;
          updateHud();
          showToast(state.health <= 0 ? "쓰러졌어요. 회복 물약을 사용해 보세요!" : "슬라임에게 공격받았어요!");
        }
      }
    }

    const nearGuide = Math.hypot(player.position.x - guide.position.x, player.position.z - guide.position.z) < 2.2;
    const nearShrine = Math.hypot(player.position.x - shrine.position.x, player.position.z - shrine.position.z) < 4.1;
    ui.hint.textContent = nearGuide ? "[E] 숲지기와 대화" : nearShrine ? "[E] 달빛 제단 조사" : "";
    ui.hint.classList.toggle("visible", !rhythm.active && (nearGuide || nearShrine));
  }

  for (const crystal of crystals) {
    if (!crystal.collected) crystal.group.rotation.y += delta * 0.35;
  }
  altarCrystal.rotation.y += delta * 0.8;
  guide.rotation.y = Math.sin(elapsed * 0.5) * 0.12;

  const sin = Math.sin(cameraAngle);
  const cos = Math.cos(cameraAngle);
  cameraTarget.set(player.position.x, 0.85, player.position.z);
  cameraPosition.set(player.position.x + sin * cameraDistance * 0.42, cameraDistance * 0.72, player.position.z + cos * cameraDistance);
  camera.position.lerp(cameraPosition, 1 - Math.exp(-4 * delta));
  camera.lookAt(cameraTarget);

  if (state.invulnerable > 0 && Math.floor(elapsed * 14) % 2 === 0) body.visible = false;
  else body.visible = true;
  renderer.render(scene, camera);
}

function animate() {
  requestAnimationFrame(animate);
  update(Math.min(clock.getDelta(), 0.05));
}
animate();
