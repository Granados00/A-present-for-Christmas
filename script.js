
import * as THREE from './three.js';

// ==================================================
// A CHRISTMAS WISH — VERSIÓN CORREGIDA
// ==================================================

const $ = id => document.getElementById(id);

const intro = $('intro');
const loading = $('loading');
const startButton = $('startButton');
const chapter = $('chapterText');
const chapterTitle = $('chapterTitle');
const chapterSubtitle = $('chapterSubtitle');
const giftHint = $('giftHint');
const giftModal = $('giftModal');
const giftTitle = $('giftTitle');
const giftMessage = $('giftMessage');
const ending = $('ending');

let started = false;
let finished = false;
let elapsed = 0;
let stage = 0;
let stageTime = 0;

// ==================================================
// ESCENA Y CÁMARA
// ==================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1425);
scene.fog = new THREE.FogExp2(0x0b1425, 0.009);

const camera = new THREE.PerspectiveCamera(
    42, window.innerWidth / window.innerHeight, 0.1, 120
);

camera.position.set(0, 4.5, 15);
camera.lookAt(0, 3.1, 0);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;

$('scene').appendChild(renderer.domElement);

// ==================================================
// ILUMINACIÓN
// ==================================================

scene.add(new THREE.HemisphereLight(0xbdd8ff, 0x536044, 1.4));
scene.add(new THREE.AmbientLight(0xffffff, 0.45));

const moonLight = new THREE.DirectionalLight(0xc4dcff, 1.9);
moonLight.position.set(-7, 12, 8);
moonLight.castShadow = true;
scene.add(moonLight);

const warmFill = new THREE.DirectionalLight(0xffd39a, 1.65);
warmFill.position.set(6, 7, 5);
scene.add(warmFill);

const warmLight = new THREE.PointLight(0xffbd62, 0, 16);
warmLight.position.set(0, 3, 3);
scene.add(warmLight);

const treeLight = new THREE.PointLight(0xffc76a, 4.2, 15);
treeLight.position.set(0, 3, 3);
scene.add(treeLight);

const goldenTreeLight = new THREE.PointLight(0xffc46b, 3.2, 12);
goldenTreeLight.position.set(1.3, 4, 2);
scene.add(goldenTreeLight);

const greenTreeLight = new THREE.PointLight(0x7dff9d, 1.6, 10);
greenTreeLight.position.set(-2, 2.8, 1.5);
scene.add(greenTreeLight);

// ==================================================
// SUELO NEVADO
// ==================================================

const floor = new THREE.Mesh(
    new THREE.CircleGeometry(35, 100),
    new THREE.MeshStandardMaterial({
        color: 0x9eacc0,
        roughness: 0.95
    })
);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.12;
floor.receiveShadow = true;
scene.add(floor);

const snowBase = new THREE.Mesh(
    new THREE.CircleGeometry(3.1, 64),
    new THREE.MeshStandardMaterial({
        color: 0xe0e8f0,
        roughness: 0.92
    })
);

snowBase.rotation.x = -Math.PI / 2;
snowBase.position.y = -0.08;
snowBase.scale.set(1, 0.72, 1);
scene.add(snowBase);

// ==================================================
// BOSQUE DEL FONDO
// ==================================================

const forest = new THREE.Group();
scene.add(forest);

function createBackgroundTree(x, z, height, radius) {
    const group = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.09, height * 0.24, 6),
        new THREE.MeshStandardMaterial({
            color: 0x202e34,
            roughness: 1
        })
    );

    trunk.position.y = height * 0.12;
    group.add(trunk);

    for (let i = 0; i < 4; i++) {
        const cone = new THREE.Mesh(
            new THREE.ConeGeometry(
                radius * (1 - i * 0.19),
                height * (0.38 - i * 0.035),
                7
            ),
            new THREE.MeshStandardMaterial({
                color: i % 2 === 0 ? 0x172c2c : 0x203b38,
                roughness: 1,
                flatShading: true
            })
        );

        cone.position.y = height * (0.32 + i * 0.17);
        group.add(cone);
    }

    group.position.set(x, 0, z);
    group.rotation.y = Math.random() * Math.PI;
    forest.add(group);
}

for (let i = 0; i < 32; i++) {
    const side = Math.random() > 0.5 ? 1 : -1;

    createBackgroundTree(
        side * (4 + Math.random() * 12),
        -5 - Math.random() * 12,
        3 + Math.random() * 5,
        0.65 + Math.random() * 0.8
    );
}

// ==================================================
// ESTRELLAS DEL CIELO
// ==================================================

const skyGeometry = new THREE.BufferGeometry();
const skyPositions = [];

for (let i = 0; i < 1100; i++) {
    skyPositions.push(
        (Math.random() - 0.5) * 70,
        Math.random() * 28 + 1,
        (Math.random() - 0.5) * 42 - 9
    );
}

skyGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(skyPositions, 3)
);

const sky = new THREE.Points(
    skyGeometry,
    new THREE.PointsMaterial({
        color: 0xffeac5,
        size: 0.055,
        transparent: true,
        opacity: 0.85
    })
);

scene.add(sky);

// ==================================================
// NIEVE FLOTANTE
// ==================================================

const snowCount = 650;
const snowGeometry = new THREE.BufferGeometry();
const snowPositions = [];

for (let i = 0; i < snowCount; i++) {
    snowPositions.push(
        (Math.random() - 0.5) * 20,
        Math.random() * 13,
        (Math.random() - 0.5) * 14
    );
}

snowGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(snowPositions, 3)
);

const snowParticles = new THREE.Points(
    snowGeometry,
    new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.045,
        transparent: true,
        opacity: 0.65
    })
);

scene.add(snowParticles);

// ==================================================
// UTILIDAD: GEOMETRÍA DE ESTRELLA
// ==================================================

function createStarGeometry(outer, inner, depth) {
    const shape = new THREE.Shape();

    for (let i = 0; i < 10; i++) {
        const angle = i * Math.PI / 5 - Math.PI / 2;
        const radius = i % 2 === 0 ? outer : inner;

        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
    }

    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.025,
        bevelThickness: 0.025
    });
}

// ==================================================
// ESTRELLA FUGAZ INICIAL
// ==================================================

const initialStar = new THREE.Group();
initialStar.position.set(-3.5, 5.8, 0);
scene.add(initialStar);

const initialStarMesh = new THREE.Mesh(
    createStarGeometry(0.29, 0.12, 0.09),
    new THREE.MeshStandardMaterial({
        color: 0xfff0c4,
        emissive: 0xffc34f,
        emissiveIntensity: 3.5,
        metalness: 0.75,
        roughness: 0.12
    })
);

initialStar.add(initialStarMesh);

const initialStarLight = new THREE.PointLight(0xffd477, 7, 8);
initialStar.add(initialStarLight);

const initialStarHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 24, 24),
    new THREE.MeshBasicMaterial({
        color: 0xffd477,
        transparent: true,
        opacity: 0.17,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    })
);

initialStar.add(initialStarHalo);

// Pequeños destellos alrededor de la estrella.

const starGlints = [];

for (let i = 0; i < 10; i++) {
    const glint = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 8, 8),
        new THREE.MeshBasicMaterial({
            color: 0xffedc0,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );

    glint.userData.angle = Math.random() * Math.PI * 2;
    glint.userData.radius = 0.25 + Math.random() * 0.24;
    glint.userData.speed = 0.5 + Math.random();

    initialStar.add(glint);
    starGlints.push(glint);
}

// Partículas pequeñas que acompañan el vuelo.

const starDust = [];

for (let i = 0; i < 24; i++) {
    const dust = new THREE.Mesh(
        new THREE.SphereGeometry(0.018 + Math.random() * 0.025, 6, 6),
        new THREE.MeshBasicMaterial({
            color: 0xffdfa0,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        })
    );

    dust.visible = false;
    scene.add(dust);

    starDust.push(dust);
}

// ==================================================
// PARTÍCULAS DE IMPACTO
// ==================================================

const impactParticles = [];

function createImpact() {
    for (let i = 0; i < 100; i++) {
        const material = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5 ? 0xffd36e : 0xffffff,
            transparent: true
        });

        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.025 + Math.random() * 0.045, 8, 8),
            material
        );

        particle.position.set(0, 0.15, 0);

        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 5;

        particle.userData.velocity = new THREE.Vector3(
            Math.cos(angle) * speed,
            Math.random() * 5,
            Math.sin(angle) * speed
        );

        particle.userData.life = 1.5 + Math.random();

        scene.add(particle);
        impactParticles.push(particle);
    }
}

// ==================================================
// ÁRBOL: TRONCO, RAMAS Y AGUJAS
// ==================================================

const tree = new THREE.Group();
tree.scale.set(1.2, 1, 1.2);
scene.add(tree);

const treeParts = [];

const TREE_HEIGHT = 6.1;
const TREE_BASE_RADIUS = 2.15;

const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 1.35, 16),
    new THREE.MeshStandardMaterial({
        color: 0x68432d,
        roughness: 0.95
    })
);

trunk.position.y = 0.68;
trunk.scale.setScalar(0.001);
trunk.castShadow = true;
tree.add(trunk);

treeParts.push({
    object: trunk,
    start: 0,
    duration: 1.3
});

const needleMaterials = [
    0x174a32, 0x205c3a, 0x286b43, 0x34764b, 0x123c2c
].map(color => new THREE.MeshStandardMaterial({
    color,
    roughness: 0.9
}));

const branchMaterial = new THREE.MeshStandardMaterial({
    color: 0x503c2a,
    roughness: 1
});

const up = new THREE.Vector3(0, 1, 0);
const needleGeometry = new THREE.ConeGeometry(0.034, 0.25, 5);

for (let tier = 0; tier < 10; tier++) {
    const tierGroup = new THREE.Group();
    const height = 0.72 + tier * 0.55;
    const normalizedHeight = height / TREE_HEIGHT;

    const radius =
        TREE_BASE_RADIUS * Math.pow(1 - normalizedHeight, 0.88) + 0.035;

    const branchCount = Math.max(7, 13 - Math.floor(tier * 0.45));
    const needleLists = needleMaterials.map(() => []);

    for (let b = 0; b < branchCount; b++) {
        const angle = (b / branchCount) * Math.PI * 2 + tier * 0.31;

        const end = new THREE.Vector3(
            Math.cos(angle) * radius * (1.08 + Math.random() * 0.1),
            -0.23 - Math.random() * 0.08,
            Math.sin(angle) * radius * (1.08 + Math.random() * 0.1)
        );

        const length = end.length();

        const branch = new THREE.Mesh(
            new THREE.CylinderGeometry(0.009, 0.045, length, 5),
            branchMaterial
        );

        branch.position.copy(end).multiplyScalar(0.5);
        branch.quaternion.setFromUnitVectors(
            up,
            end.clone().normalize()
        );

        branch.castShadow = true;
        tierGroup.add(branch);

        for (let n = 0; n < 16; n++) {
            const t = 0.13 + (n / 16) * 0.84;

            const basePosition = new THREE.Vector3().lerpVectors(
                new THREE.Vector3(),
                end,
                t
            );

            for (let k = 0; k < 5; k++) {
                const spreadAngle = (k / 5) * Math.PI * 2 + n * 0.8;
                const spread = 0.09 + Math.random() * 0.12;

                const position = basePosition.clone();

                position.x += Math.cos(spreadAngle) * spread;
                position.y += Math.sin(spreadAngle) * spread * 0.55;
                position.z += Math.sin(spreadAngle) * spread;

                const direction = new THREE.Vector3(
                    Math.cos(angle) * (0.55 + Math.random() * 0.3),
                    (Math.random() - 0.25) * 0.9,
                    Math.sin(angle) * (0.55 + Math.random() * 0.3)
                ).normalize();

                needleLists[
                    Math.floor(Math.random() * needleLists.length)
                ].push({
                    position,
                    direction,
                    scale: 0.7 + Math.random() * 0.75
                });
            }
        }
    }

    const dummy = new THREE.Object3D();

    needleLists.forEach((list, materialIndex) => {
        if (!list.length) return;

        const instanced = new THREE.InstancedMesh(
            needleGeometry,
            needleMaterials[materialIndex],
            list.length
        );

        list.forEach((needle, index) => {
            dummy.position.copy(needle.position);
            dummy.quaternion.setFromUnitVectors(up, needle.direction);
            dummy.scale.set(1, needle.scale, 1);
            dummy.updateMatrix();
            instanced.setMatrixAt(index, dummy.matrix);
        });

        instanced.instanceMatrix.needsUpdate = true;
        instanced.castShadow = true;
        instanced.receiveShadow = true;
        tierGroup.add(instanced);
    });

    tierGroup.position.y = height;
    tierGroup.scale.setScalar(0.001);
    tree.add(tierGroup);

    treeParts.push({
        object: tierGroup,
        start: 1.2 + tier * 0.52,
        duration: 1.25
    });
}

// ==================================================
// GUIRNALDA ORIGINAL DEL ÁRBOL
// ==================================================

const garlandPoints = [];

const GARLAND_START = 0.55;
const GARLAND_END = 6.12;
const GARLAND_TURNS = 6.4;

for (let i = 0; i <= 800; i++) {
    const t = i / 800;
    const angle = t * Math.PI * 2 * GARLAND_TURNS;
    const radius = TREE_BASE_RADIUS * 0.97 * (1 - t) + 0.035;

    garlandPoints.push(new THREE.Vector3(
        Math.cos(angle) * radius,
        GARLAND_START + t * (GARLAND_END - GARLAND_START),
        Math.sin(angle) * radius
    ));
}

const garlandGeometry = new THREE.BufferGeometry().setFromPoints(garlandPoints);

const garlandMaterial = new THREE.LineBasicMaterial({
    color: 0xffc75e,
    transparent: true,
    opacity: 0
});

const garland = new THREE.Line(garlandGeometry, garlandMaterial);
garland.geometry.setDrawRange(0, 0);
tree.add(garland);

// ==================================================
// LUCES DE LA GUIRNALDA
// ==================================================

const garlandLights = [];

for (let i = 0; i < 150; i++) {
    const t = i / 149;
    const angle = t * Math.PI * 2 * GARLAND_TURNS;
    const radius = TREE_BASE_RADIUS * 0.97 * (1 - t) + 0.035;

    const light = new THREE.Mesh(
        new THREE.SphereGeometry(0.048, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffd477 })
    );

    light.position.set(
        Math.cos(angle) * radius,
        GARLAND_START + t * (GARLAND_END - GARLAND_START),
        Math.sin(angle) * radius
    );

    light.visible = false;
    tree.add(light);
    garlandLights.push(light);
}

// ==================================================
// PUNTOS DE LUZ EN LAS RAMAS
// ==================================================

const branchLights = [];

for (let i = 0; i < 48; i++) {
    const t = 0.08 + Math.random() * 0.85;
    const angle = Math.random() * Math.PI * 2;
    const radius = TREE_BASE_RADIUS * (1 - t) * 0.78;

    const light = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 8),
        new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5 ? 0xffe3a0 : 0xffc65d
        })
    );

    light.position.set(
        Math.cos(angle) * radius,
        0.7 + t * 5.1,
        Math.sin(angle) * radius
    );

    light.visible = false;
    tree.add(light);
    branchLights.push(light);
}

// ==================================================
// ESFERAS NAVIDEÑAS
// ==================================================

const ornaments = [];

const ornamentColors = [
    0xc51f36, 0xe1aa3c, 0xf4e8d1, 0x8e182b, 0xc5cbd4
];

for (let i = 0; i < 36; i++) {
    const color = ornamentColors[
        Math.floor(Math.random() * ornamentColors.length)
    ];

    const material = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.78,
        roughness: 0.14,
        emissive: color,
        emissiveIntensity: 0.08
    });

    const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.09 + Math.random() * 0.055, 24, 24),
        material
    );

    const t = 0.08 + Math.random() * 0.84;
    const angle = Math.random() * Math.PI * 2;
    const radius = TREE_BASE_RADIUS * (1 - t) * 0.86;

    const target = new THREE.Vector3(
        Math.cos(angle) * radius,
        0.75 + t * 5,
        Math.sin(angle) * radius
    );

    // Las esferas del frente quedan un poco más visibles.
    if (Math.sin(angle) > 0.35) {
        target.z += 0.25;
    }

    sphere.position.set(
        (Math.random() - 0.5) * 14,
        3 + Math.random() * 6,
        (Math.random() - 0.5) * 8
    );

    sphere.visible = false;
    sphere.castShadow = true;
    tree.add(sphere);

    ornaments.push({
        object: sphere,
        target,
        arrived: false
    });
}

// ==================================================
// REGALOS
// ==================================================

const gifts = [];

const giftData = [
    {
        title: 'Un deseo',
        message: 'Que el próximo año te traiga muchas cosas buenas.'
    },
    {
        title: '👾',
        message: 'Aunque te pasen muchas cosas en tu día recuerda que eres muy pro y puedes con todo'
    },
    {
        title: '愛',
        message: ''
    },
    {
        title: 'Para ti',
        message: 'Este pequeño universo navideño fue preparado pensando en ti.'
    }
];

const giftColors = [0xa91e31, 0xc79a3e, 0x1e5940, 0x762333];

function createGift(index) {
    const group = new THREE.Group();
    const color = giftColors[index % giftColors.length];

    const boxMaterial = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.3,
        metalness: 0.15
    });

    const ribbonMaterial = new THREE.MeshStandardMaterial({
        color: 0xf4d78e,
        metalness: 0.62,
        roughness: 0.2
    });

    const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 0.62, 0.75),
        boxMaterial
    );

    box.position.y = 0.38;
    box.castShadow = true;
    group.add(box);

    const ribbonA = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.65, 0.77),
        ribbonMaterial
    );

    ribbonA.position.y = 0.38;
    group.add(ribbonA);

    const ribbonB = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.65, 0.13),
        ribbonMaterial
    );

    ribbonB.position.y = 0.38;
    group.add(ribbonB);

    const lid = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.15, 0.85),
        boxMaterial
    );

    lid.position.y = 0.75;
    group.add(lid);

    const bow = new THREE.Mesh(
        new THREE.TorusGeometry(0.15, 0.035, 8, 18),
        ribbonMaterial
    );

    bow.position.y = 0.86;
    bow.rotation.x = Math.PI / 2;
    group.add(bow);

    const angle = index / 4 * Math.PI * 2;

    const target = new THREE.Vector3(
        Math.cos(angle) * 2.25,
        0,
        Math.sin(angle) * 1.55
    );

    // Solo el regalo amarillo se adelanta un poco.
    if (index === 1) {
        target.z += 0.25;
    }

    group.position.set(
        target.x * 2.5,
        3 + Math.random() * 2,
        target.z * 2.5
    );

    group.scale.setScalar(0.001);
    group.visible = false;
    group.userData.giftIndex = index;

    scene.add(group);

    gifts.push({
        object: group,
        target,
        arrived: false
    });
}

for (let i = 0; i < 4; i++) createGift(i);

// ==================================================
// ESTRELLA DE LA PUNTA
// ==================================================

const topper = new THREE.Group();
topper.position.set(0, 6.25, 0);
topper.visible = false;
tree.add(topper);

const topperMesh = new THREE.Mesh(
    createStarGeometry(0.42, 0.18, 0.13),
    new THREE.MeshStandardMaterial({
        color: 0xffe6a2,
        emissive: 0xffb52e,
        emissiveIntensity: 2.7,
        metalness: 0.55,
        roughness: 0.16
    })
);

topper.add(topperMesh);

const topperLight = new THREE.PointLight(0xffc85c, 0, 9);
topper.add(topperLight);

const topperHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 24, 24),
    new THREE.MeshBasicMaterial({
        color: 0xffd477,
        transparent: true,
        opacity: 0.14
    })
);

topper.add(topperHalo);

// ==================================================
// CHISPAS DORADAS
// ==================================================

const sparkles = [];
const sparkleColors = [0xffd477, 0xfff0c9, 0xffb94e, 0xffffff];

for (let i = 0; i < 140; i++) {
    const sparkle = new THREE.Mesh(
        new THREE.SphereGeometry(0.018 + Math.random() * 0.035, 8, 8),
        new THREE.MeshBasicMaterial({
            color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)],
            transparent: true,
            opacity: 0
        })
    );

    const angle = Math.random() * Math.PI * 2;
    const radius = 0.8 + Math.random() * 3;

    sparkle.position.set(
        Math.cos(angle) * radius,
        0.5 + Math.random() * 6,
        Math.sin(angle) * radius
    );

    sparkle.userData.phase = Math.random() * Math.PI * 2;
    sparkle.userData.speed = 0.7 + Math.random() * 1.8;
    sparkle.userData.baseY = sparkle.position.y;

    tree.add(sparkle);
    sparkles.push(sparkle);
}

// ==================================================
// DOS CINTAS LUMINOSAS QUE ENVUELVEN EL ÁRBOL
// ==================================================

const wrappingLights = [];

function createWrappingLight(direction, color) {
    const points = [];
    const total = 700;

    for (let i = 0; i <= total; i++) {
        const t = i / total;
        const angle = direction * t * Math.PI * 2 * 2.35;
        const radius = 2.3 * Math.pow(1 - t, 0.86) + 0.045;
        const y = 0.22 + t * 6.12;

        points.push(new THREE.Vector3(
            Math.cos(angle) * radius,
            y,
            Math.sin(angle) * radius
        ));
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    const glow = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
            color,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );

    const core = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
            color: 0xfff1c5,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );

    glow.geometry.setDrawRange(0, 0);
    core.geometry.setDrawRange(0, 0);

    tree.add(glow);
    tree.add(core);

    const travelingSpark = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 12, 12),
        new THREE.MeshBasicMaterial({
            color: 0xffe4a0,
            blending: THREE.AdditiveBlending
        })
    );

    travelingSpark.visible = false;
    tree.add(travelingSpark);

    const light = new THREE.PointLight(color, 0, 4);
    tree.add(light);

    wrappingLights.push({
        glow,
        core,
        points,
        travelingSpark,
        light,
        direction
    });
}

createWrappingLight(1, 0xffb83e);
createWrappingLight(-1, 0xffe6a0);

// ==================================================
// FUEGOS ARTIFICIALES
// ==================================================

const fireworks = [];

function createFirework(x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const colors = [
        0xffd16c, 0xff5269, 0x8fcaff, 0xffe9b0, 0xffffff
    ];

    const color = colors[Math.floor(Math.random() * colors.length)];

    for (let i = 0; i < 45; i++) {
        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.035, 6, 6),
            new THREE.MeshBasicMaterial({
                color,
                transparent: true
            })
        );

        const phi = Math.random() * Math.PI * 2;
        const theta = Math.random() * Math.PI;

        const direction = new THREE.Vector3(
            Math.sin(theta) * Math.cos(phi),
            Math.cos(theta),
            Math.sin(theta) * Math.sin(phi)
        );

        particle.userData.velocity = direction.multiplyScalar(
            1.5 + Math.random() * 2.2
        );

        particle.userData.life = 1.2 + Math.random() * 0.6;
        group.add(particle);
    }

    scene.add(group);
    fireworks.push(group);
}

// ==================================================
// FUNCIONES GENERALES
// ==================================================

function smooth(t) {
    return t * t * (3 - 2 * t);
}

function setChapter(title, subtitle = '') {
    chapterTitle.textContent = title;
    chapterSubtitle.textContent = subtitle;
    chapter.classList.remove('hidden');
}

function hideChapter() {
    chapter.classList.add('hidden');
}

// ==================================================
// COMENZAR EXPERIENCIA
// ==================================================

function beginExperience() {
    if (started) return;

    started = true;
    intro.classList.add('hidden');

    stage = 1;
    stageTime = 0;
    elapsed = 0;

    setChapter(
        'Un deseo comienza...',
        'Solo hace falta una pequeña chispa'
    );
}

startButton.addEventListener('click', beginExperience);

// ==================================================
// MOVIMIENTO DE LA ESTRELLA
// ==================================================

function updateInitialStar() {
    const time = elapsed;

    if (!started) {
        initialStar.position.set(
            -3.5,
            5.8 + Math.sin(time * 1.8) * 0.12,
            0
        );

        initialStar.rotation.z = Math.sin(time * 0.8) * 0.08;
        initialStar.scale.setScalar(1 + Math.sin(time * 2.5) * 0.035);
    }

    if (stage === 1) {
        const t = THREE.MathUtils.clamp(stageTime / 3.2, 0, 1);
        const eased = smooth(t);

        // El centro de la trayectoria conduce la estrella
        // desde el cielo hasta el pie del árbol.

        const centerX = -3.5 + 3.5 * eased;
        const centerY = 5.8 - 5.62 * eased;

        // La espiral comienza amplia y se cierra poco a poco.
        // Da dos vueltas y media antes de llegar al centro.

        const turns = Math.PI * 5 * t;
        const radius = 0.68 * Math.pow(1 - t, 1.25);

        const spiralX = Math.cos(turns) * radius;
        const spiralY = Math.sin(turns) * radius * 0.72;

        initialStar.position.set(
            centerX + spiralX,
            centerY + spiralY,
            Math.sin(turns * 0.5) * 0.12
        );

        initialStar.rotation.z =
            Math.sin(turns) * 0.16 + t * 0.8;

        initialStar.rotation.y =
            Math.sin(turns * 0.5) * 0.12;

        initialStar.scale.setScalar(
            1 + Math.sin(t * Math.PI) * 0.13
        );

        // Polvo luminoso que queda detrás de la estrella.
        starDust.forEach((dust, i) => {
            const delay = i * 0.035;
            const past = Math.max(0, stageTime - delay);

            dust.visible = past > 0 && t < 1;

            if (dust.visible) {
                const angle = turns - i * 0.22;
                const trailRadius = radius + i * 0.012;

                dust.position.set(
                    centerX + Math.cos(angle) * trailRadius,
                    centerY + Math.sin(angle) * trailRadius * 0.72,
                    0
                );

                dust.material.opacity = Math.max(
                    0,
                    0.65 - i * 0.022
                );
            }
        });
    }

    initialStarHalo.scale.setScalar(
        1.35 + Math.sin(time * 3.5) * 0.15
    );

    initialStarHalo.material.opacity =
        0.14 + (Math.sin(time * 4) + 1) * 0.045;

    initialStarLight.intensity =
        6.5 + Math.sin(time * 5) * 1.1;

    starGlints.forEach(glint => {
        const angle =
            glint.userData.angle + time * glint.userData.speed;

        glint.position.set(
            Math.cos(angle) * glint.userData.radius,
            Math.sin(angle) * glint.userData.radius,
            0.08
        );

        glint.material.opacity =
            0.3 + (Math.sin(time * 5 + angle) + 1) * 0.3;
    });
}

// ==================================================
// SECUENCIA PRINCIPAL
// ==================================================

function updateStage(dt) {
    if (!started || finished) return;

    stageTime += dt;

    // 1. ESTRELLA FUGAZ

    if (stage === 1) {
        if (stageTime >= 3.2) {
            initialStar.visible = false;
            starDust.forEach(dust => dust.visible = false);

            createImpact();

            stage = 2;
            stageTime = 0;
            warmLight.intensity = 6;
        }
    }

    // 2. IMPACTO

    else if (stage === 2) {
        warmLight.intensity = Math.max(0, 6 - stageTime * 3);

        if (stageTime > 1.1) {
            setChapter(
                'Y así comienza la magia',
                'Todo empieza a cobrar vida'
            );

            stage = 3;
            stageTime = 0;
        }
    }

    // 3. CRECIMIENTO DEL ÁRBOL

    else if (stage === 3) {
        treeParts.forEach(part => {
            const t = THREE.MathUtils.clamp(
                (stageTime - part.start) / part.duration,
                0,
                1
            );

            part.object.scale.setScalar(smooth(t));
        });

        if (stageTime > 7.5) {
            setChapter(
                '',
                ''
            );

            stage = 4;
            stageTime = 0;
        }
    }

    // 4. LUCES DE LA GUIRNALDA

    else if (stage === 4) {
        const t = Math.min(stageTime / 4.2, 1);
        const eased = smooth(t);

        garlandMaterial.opacity = 1;

        garland.geometry.setDrawRange(
            0,
            Math.floor(garlandPoints.length * eased)
        );

        garlandLights.forEach((light, i) => {
            light.visible = i / garlandLights.length <= eased;
        });

        branchLights.forEach((light, i) => {
            light.visible = i / branchLights.length < eased;
        });

        if (t >= 1) {
            stage = 5;
            stageTime = 0;
        }
    }

    // 5. ESFERAS NAVIDEÑAS

    else if (stage === 5) {
        ornaments.forEach((ornament, i) => {
            const t = THREE.MathUtils.clamp(
                (stageTime - i * 0.1) / 1.5,
                0,
                1
            );

            if (t > 0) {
                ornament.object.visible = true;

                ornament.object.position.lerpVectors(
                    ornament.object.position,
                    ornament.target,
                    0.09
                );

                if (t >= 1) {
                    ornament.object.position.copy(ornament.target);
                    ornament.arrived = true;
                }
            }
        });

        if (stageTime > 5.5) {
            setChapter(
                '',
                ''
            );

            stage = 6;
            stageTime = 0;
        }
    }

    // 6. REGALOS

    else if (stage === 6) {
        gifts.forEach((gift, i) => {
            const t = THREE.MathUtils.clamp(
                (stageTime - i * 0.5) / 1.5,
                0,
                1
            );

            if (t > 0) {
                gift.object.visible = true;

                gift.object.position.lerpVectors(
                    gift.object.position,
                    gift.target,
                    0.09
                );

                gift.object.scale.setScalar(
                    Math.max(0.001, smooth(t))
                );

                if (t >= 1) {
                    gift.object.position.copy(gift.target);
                    gift.object.scale.setScalar(1);
                    gift.arrived = true;
                }
            }
        });

        if (stageTime > 4.8) {
            stage = 7;
            stageTime = 0;
        }
    }

    // 7. DOS CINTAS DE LUZ ENVUELVEN EL ÁRBOL

    else if (stage === 7) {
        if (stageTime >= 2.5) {
            stage = 8;
            stageTime = 0;
        }
    }

    // 8. ESTRELLA DE LA PUNTA

    else if (stage === 8) {
        topper.visible = true;

        const t = Math.min(stageTime / 1.5, 1);

        topper.scale.setScalar(smooth(t));
        topperLight.intensity = t * 5;

        if (t >= 1) {
            setChapter(
                'Que nunca se apague la magia',
                ''
            );

            stage = 9;
            stageTime = 0;
        }
    }

    // 9. FUEGOS ARTIFICIALES

    else if (stage === 9) {
        if (Math.random() < 0.045) {
            createFirework(
                (Math.random() - 0.5) * 13,
                5 + Math.random() * 5,
                -3 - Math.random() * 3
            );
        }

        if (stageTime > 5) {
            hideChapter();

            giftHint.classList.remove('hidden');
            ending.classList.remove('hidden');

            finished = true;
        }
    }
}

// ==================================================
// ACTUALIZACIÓN DE LAS DOS CINTAS
// ==================================================

function updateWrappingLights() {
    wrappingLights.forEach((ribbon, index) => {
        let progress = 0;

        if (stage === 7) {
            progress = THREE.MathUtils.clamp(stageTime / 2.5, 0, 1);
        } else if (stage > 7) {
            progress = 1;
        }

        const visible = stage >= 7;

        ribbon.glow.visible = visible;
        ribbon.core.visible = visible;

        ribbon.travelingSpark.visible =
            visible && progress < 1;

        const count = Math.floor(ribbon.points.length * progress);

        ribbon.glow.geometry.setDrawRange(0, count);
        ribbon.core.geometry.setDrawRange(0, count);

        ribbon.glow.material.opacity = visible ? 0.75 : 0;
        ribbon.core.material.opacity = visible ? 0.95 : 0;

        if (progress > 0 && progress < 1) {
            const pointIndex = Math.min(
                Math.floor(progress * 700),
                700
            );

            const position = ribbon.points[pointIndex];

            ribbon.travelingSpark.position.copy(position);
            ribbon.light.position.copy(position);

            ribbon.light.intensity =
                3.5 + Math.sin(elapsed * 9 + index) * 1.2;
        } else if (progress >= 1) {
            ribbon.travelingSpark.visible = false;
            ribbon.light.intensity = 1.5;
        } else {
            ribbon.light.intensity = 0;
        }
    });
}

// ==================================================
// ACTUALIZAR PARTÍCULAS
// ==================================================

function updateParticles(dt) {
    for (let i = impactParticles.length - 1; i >= 0; i--) {
        const particle = impactParticles[i];

        particle.position.addScaledVector(
            particle.userData.velocity,
            dt
        );

        particle.userData.velocity.y -= 3 * dt;
        particle.userData.life -= dt;

        particle.material.opacity = Math.max(
            0,
            particle.userData.life / 1.5
        );

        if (particle.userData.life <= 0) {
            scene.remove(particle);
            particle.geometry.dispose();
            particle.material.dispose();
            impactParticles.splice(i, 1);
        }
    }

    for (let i = fireworks.length - 1; i >= 0; i--) {
        const firework = fireworks[i];
        let alive = false;

        for (const particle of firework.children) {
            if (particle.userData.life <= 0) continue;

            alive = true;

            particle.position.addScaledVector(
                particle.userData.velocity,
                dt
            );

            particle.userData.velocity.multiplyScalar(0.985);
            particle.userData.velocity.y -= 0.6 * dt;
            particle.userData.life -= dt;

            particle.material.opacity = Math.max(
                0,
                particle.userData.life / 1.5
            );
        }

        if (!alive) {
            scene.remove(firework);

            firework.children.forEach(particle => {
                particle.geometry.dispose();
                particle.material.dispose();
            });

            fireworks.splice(i, 1);
        }
    }
}

// ==================================================
// CHISPAS Y BRILLOS
// ==================================================

function updateSparkles() {
    sparkles.forEach(sparkle => {
        const phase =
            elapsed * sparkle.userData.speed +
            sparkle.userData.phase;

        sparkle.material.opacity = started
            ? 0.25 + (Math.sin(phase) + 1) * 0.3
            : 0;

        sparkle.scale.setScalar(
            0.65 + (Math.sin(phase * 1.4) + 1) * 0.35
        );

        sparkle.position.y =
            sparkle.userData.baseY +
            Math.sin(phase * 0.5) * 0.12;
    });
}

// ==================================================
// MOVIMIENTO DE NIEVE
// ==================================================

function updateSnow(dt) {
    const positions = snowGeometry.attributes.position;

    for (let i = 0; i < snowCount; i++) {
        let y = positions.getY(i);
        let x = positions.getX(i);

        y -= dt * (0.35 + (i % 7) * 0.06);
        x += Math.sin(elapsed + i) * dt * 0.08;

        if (y < 0) {
            y = 13;
            x = (Math.random() - 0.5) * 20;
        }

        positions.setY(i, y);
        positions.setX(i, x);
    }

    positions.needsUpdate = true;
}

// ==================================================
// REGALOS INTERACTIVOS
// ==================================================

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function openGift(index) {
    const data = giftData[index];
    if (!data) return;

    giftTitle.textContent = data.title;
    giftMessage.textContent = data.message;

    // Si el regalo no tiene mensaje, solo se muestra el título.
    giftMessage.hidden = !data.message;

    giftModal.classList.remove('hidden');
}

$('closeGift').addEventListener('click', () => {
    giftModal.classList.add('hidden');
});

giftModal.addEventListener('click', event => {
    if (event.target === giftModal) {
        giftModal.classList.add('hidden');
    }
});

renderer.domElement.addEventListener('pointerdown', event => {
    if (!finished || !giftModal.classList.contains('hidden')) return;

    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const objects = gifts.flatMap(gift => gift.object.children);
    const hits = raycaster.intersectObjects(objects, false);

    if (hits.length > 0) {
        let parent = hits[0].object;

        while (parent && parent.userData.giftIndex === undefined) {
            parent = parent.parent;
        }

        if (parent) openGift(parent.userData.giftIndex);
    }
});

// ==================================================
// REINICIAR
// ==================================================

$('replayButton').addEventListener('click', () => {
    window.location.reload();
});

// ==================================================
// MOVIMIENTO SUAVE DE CÁMARA
// ==================================================

let pointerX = 0;
let pointerY = 0;

window.addEventListener('pointermove', event => {
    pointerX = (event.clientX / window.innerWidth - 0.5) * 0.55;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 0.2;
});

// ==================================================
// ANIMACIÓN PRINCIPAL — UN SOLO BUCLE
// ==================================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    updateStage(dt);
    updateInitialStar();
    updateWrappingLights();
    updateParticles(dt);
    updateSparkles();
    updateSnow(dt);

    sky.rotation.y += dt * 0.002;

    camera.position.x += (pointerX - camera.position.x) * 0.012;

    camera.position.y += (
        (4.5 - pointerY) - camera.position.y
    ) * 0.012;

    camera.lookAt(0, 3.1, 0);

    if (started) {
        garlandLights.forEach((light, i) => {
            if (!light.visible) return;

            const pulse = Math.sin(elapsed * 4 + i * 0.4);

            light.material.color.setHex(
                pulse > 0 ? 0xffd477 : 0xfff0bd
            );

            light.scale.setScalar(
                0.85 + (pulse + 1) * 0.16
            );
        });

        branchLights.forEach((light, i) => {
            if (!light.visible) return;

            const pulse = Math.sin(elapsed * 3 + i);

            light.material.color.setHex(
                pulse > 0 ? 0xffe3a0 : 0xffc65d
            );
        });

        topper.rotation.y += dt * 0.55;
        topper.rotation.z = Math.sin(elapsed * 1.2) * 0.06;

        gifts.forEach((gift, i) => {
            if (gift.arrived) {
                gift.object.position.y =
                    gift.target.y +
                    Math.sin(elapsed * 1.5 + i) * 0.035;
            }
        });

        treeLight.intensity = 4.1 + Math.sin(elapsed * 1.7) * 0.35;
        goldenTreeLight.intensity = 3 + Math.sin(elapsed * 2.1) * 0.45;
        greenTreeLight.intensity = 1.5 + Math.sin(elapsed * 1.4) * 0.2;
    }

    renderer.render(scene, camera);
}

// ==================================================
// RESPONSIVE
// ==================================================

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ==================================================
// INICIO
// ==================================================

animate();

loading.classList.add('hidden');
