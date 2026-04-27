import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

// Import Shader Files (Pastikan file ini tetap ada di folder src/shaders/)
import glaucomaFrag from './src/shaders/glaucoma.frag?raw';
import cataractFrag from './src/shaders/cataract.frag?raw';
import amdFrag from './src/shaders/amd.frag?raw';

// --- 1. SETUP RENDERER & SCENE ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505); 
scene.fog = null; // Memastikan pemandangan kota di luar sangat jernih

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(0, 1.7, 4.5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Bayangan sangat halus
renderer.toneMapping = THREE.ACESFilmicToneMapping; // Realisme warna kamera sinematik
renderer.toneMappingExposure = 1.0;
document.getElementById('app').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.2, 0);

// --- 2. SISTEM PENCAHAYAAN (REALISTIS INDOOR) ---
// HemisphereLight memantulkan cahaya agar bagian bawah meja dan bayangan tidak hitam pekat
const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 1.0); 
scene.add(hemiLight);

// AmbientLight tambahan untuk melembutkan area sudut
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); 
scene.add(ambientLight);

// Matahari (Menyorot dari luar jendela Kiri)
const mainLight = new THREE.DirectionalLight(0xfff5e6, 2.0); 
mainLight.position.set(-30, 15, 5); 
mainLight.target.position.set(0, 0, 0); 
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 2048;
mainLight.shadow.mapSize.height = 2048;
mainLight.shadow.bias = -0.0005;
mainLight.shadow.camera.left = -20;
mainLight.shadow.camera.right = 20;
mainLight.shadow.camera.top = 20;
mainLight.shadow.camera.bottom = -20;
scene.add(mainLight);
scene.add(mainLight.target);

const pointLight = new THREE.PointLight(0xffaa00, 0.4, 10);
pointLight.position.set(-2, 2, 1);
scene.add(pointLight);

// --- 3. TEKSTUR & OBJEK DINAMIS ---
const sceneGroups = {
    office: new THREE.Group(),
    snellen: new THREE.Group(),
    reading: new THREE.Group()
};

// A. Tekstur Papan Snellen (Skala Proporsional Klinis & Full Teks)
const createSnellenTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 2048;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1024, 2048);
    
    ctx.fillStyle = '#000000'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 320px sans-serif'; ctx.fillText('E', 512, 250);
    ctx.font = 'bold 220px sans-serif'; ctx.fillText('F   P', 512, 550);
    ctx.font = 'bold 160px sans-serif'; ctx.fillText('T  O  Z', 512, 800);
    ctx.font = 'bold 120px sans-serif'; ctx.fillText('L  P  E  D', 512, 1020);
    ctx.font = 'bold 90px sans-serif';  ctx.fillText('P  E  C  F  D', 512, 1200);
    ctx.font = 'bold 65px sans-serif';  ctx.fillText('E  D  F  C  Z  P', 512, 1350);
    
    ctx.fillStyle = '#e74c3c'; ctx.fillRect(150, 1450, 724, 15);
    ctx.fillStyle = '#000000'; ctx.font = 'bold 50px sans-serif'; ctx.fillText('F  E  L  O  P  Z  D', 512, 1520);
    
    ctx.fillStyle = '#2ecc71'; ctx.fillRect(150, 1600, 724, 15);
    ctx.fillStyle = '#000000'; ctx.font = 'bold 40px sans-serif'; ctx.fillText('D  E  F  P  O  T  E  C', 512, 1670);
    ctx.font = 'bold 30px sans-serif'; ctx.fillText('L  E  F  O  D  P  C  T', 512, 1760);

    // Indikator Ketajaman Visus di sisi kiri
    ctx.textAlign = 'left'; ctx.font = 'bold 25px sans-serif';
    ctx.fillText('20/200', 60, 250);
    ctx.fillText('20/100', 60, 550);
    ctx.fillText('20/70', 60, 800);
    ctx.fillText('20/50', 60, 1020);
    ctx.fillText('20/40', 60, 1200);
    ctx.fillText('20/30', 60, 1350);
    ctx.fillText('20/25', 60, 1520);
    ctx.fillText('20/20', 60, 1670);
    ctx.fillText('20/15', 60, 1760);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tex.colorSpace = THREE.SRGBColorSpace; 
    return tex;
};

// B. Tekstur Buku (Full Teks Metodologi Skripsi Anda)
const createBookTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048; canvas.height = 1024; 
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#fdfbf7'; ctx.fillRect(0, 0, 2048, 1024);
    const grad = ctx.createLinearGradient(974, 0, 1074, 0);
    grad.addColorStop(0, '#fdfbf7'); grad.addColorStop(0.5, '#dcd8cc'); grad.addColorStop(1, '#fdfbf7');
    ctx.fillStyle = grad; ctx.fillRect(974, 0, 100, 1024);
    
    ctx.fillStyle = '#111111'; 
    ctx.font = 'bold 50px Georgia'; ctx.fillText('BAB I: PENDAHULUAN', 120, 150);
    ctx.font = '35px Georgia';
    const p1 = [
        "Penyakit degeneratif mata seperti Glaukoma, Katarak,",
        "dan Age-related Macular Degeneration (AMD) merupakan",
        "penyebab utama kebutaan global. Namun, sangat sulit",
        "bagi masyarakat umum atau tenaga medis untuk",
        "memvisualisasikan bagaimana penderita melihat dunia",
        "secara real-time.",
        "",
        "Sebagian besar simulator yang ada saat ini hanya berupa",
        "gambar statis atau mensimulasikan satu penyakit secara",
        "terisolasi. Belum banyak simulator berbasis web yang",
        "mampu menampilkan komplikasi penyakit (Comorbidity)",
        "secara bersamaan, apalagi menggunakan model matematis",
        "non-linear untuk progresi kerusakan saraf mata."
    ];
    for(let i=0; i<p1.length; i++) ctx.fillText(p1[i], 120, 230 + (i*50));
    
    ctx.font = 'bold 45px Georgia'; ctx.fillText('Metodologi & Parameter Klinis', 1100, 150);
    ctx.font = '35px Georgia';
    const p2 = [
        "Proyek ini menggunakan WebGL (Three.js) sebagai",
        "engine 3D dan GLSL untuk pemrosesan citra pasca-render.",
        "Parameter simulasi dikalibrasi berdasarkan literatur medis:",
        "",
        "• Glaukoma: Tunnel Vision (Penyempitan Lapang Pandang).",
        "  Masking dihitung dari jarak Euclidean piksel dari pusat.",
        "• Katarak: Blurring (Pandangan Kabur). Menggunakan",
        "  Kernel Convolution (Gaussian Blur) untuk meniru",
        "  hamburan cahaya pada lensa mata.",
        "• AMD: Metamorphopsia (Distorsi) & Scotoma.",
        "  Memanipulasi koordinat UV menggunakan gelombang sinus.",
        "",
        "Semua efek dikendalikan oleh fungsi Eksponensial Decay."
    ];
    for(let i=0; i<p2.length; i++) ctx.fillText(p2[i], 1100, 230 + (i*50));
    
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
};

// C. Pembuat Tekstur Kota (SIANG & MALAM)
const createCityTexture = (isNight) => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048; canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    const skyGrad = ctx.createLinearGradient(0, 0, 0, 1024);
    if (isNight) {
        skyGrad.addColorStop(0, '#020205'); skyGrad.addColorStop(1, '#1a1a2e'); 
        ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, 2048, 1024);
        ctx.fillStyle = '#e0e0e0'; ctx.beginPath(); ctx.arc(1600, 200, 50, 0, Math.PI * 2); ctx.fill(); // Bulan
    } else {
        skyGrad.addColorStop(0, '#4facfe'); skyGrad.addColorStop(1, '#81ecec'); 
        ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, 2048, 1024);
        ctx.fillStyle = '#fdcb6e'; ctx.beginPath(); ctx.arc(1600, 250, 100, 0, Math.PI * 2); ctx.fill(); // Matahari
    }

    ctx.fillStyle = isNight ? '#11111a' : '#b2bec3';
    for(let i = 0; i < 60; i++) {
        let w = 50 + Math.random() * 80; let h = 300 + Math.random() * 250;
        ctx.fillRect(i * 35, 1024 - h, w, h);
    }

    ctx.fillStyle = isNight ? '#1e1e2d' : '#8395a7';
    for(let i = 0; i < 50; i++) {
        let w = 70 + Math.random() * 100; let h = 250 + Math.random() * 400;
        ctx.fillRect(i * 45 - 20, 1024 - h, w, h);
    }

    ctx.fillStyle = isNight ? '#0c0c14' : '#576574'; 
    for(let i = 0; i < 40; i++) {
        let w = 90 + Math.random() * 130; let h = 400 + Math.random() * 450; let x = i * 60 - 40;
        ctx.fillRect(x, 1024 - h, w, h);
        
        ctx.fillStyle = isNight ? '#feca57' : '#c8d6e5'; 
        for(let wy = 1024 - h + 30; wy < 1024; wy += 35) {
            for(let wx = x + 15; wx < x + w - 15; wx += 25) {
                if(Math.random() > (isNight ? 0.7 : 0.3)) {
                    ctx.globalAlpha = isNight ? 1.0 : 0.6; 
                    ctx.fillRect(wx, wy, 12, 18);
                    ctx.globalAlpha = 1.0;
                }
            }
        }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
};

const cityDayTex = createCityTexture(false);
const cityNightTex = createCityTexture(true);

// D. Arsitektur Ruangan (Lantai Terang & Jendela Besar Kiri)
const createCommonEnv = (group) => {
    // Lantai Cerah (Mencegah ruangan hitam pekat)
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xdcdde1, roughness: 0.6 }); 
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; group.add(floor);
    
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf5f6fa, roughness: 1.0 }); 
    
    const wallRight = new THREE.Mesh(new THREE.PlaneGeometry(40, 15), wallMat); wallRight.rotation.y = -Math.PI/2; wallRight.position.set(15, 7.5, 0); wallRight.receiveShadow = true; group.add(wallRight);
    const wallBack = new THREE.Mesh(new THREE.PlaneGeometry(40, 15), wallMat); wallBack.position.set(0, 7.5, -15); wallBack.receiveShadow = true; group.add(wallBack);
    const wallFront = new THREE.Mesh(new THREE.PlaneGeometry(40, 15), wallMat); wallFront.rotation.y = Math.PI; wallFront.position.set(0, 7.5, 15); wallFront.receiveShadow = true; group.add(wallFront);

    // Jendela Kiri Terbuka Lebar
    const wallLeftBottom = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.2), wallMat); wallLeftBottom.rotation.y = Math.PI/2; wallLeftBottom.position.set(-15, 0.6, 0); wallLeftBottom.receiveShadow = true; group.add(wallLeftBottom);
    const wallLeftTop = new THREE.Mesh(new THREE.PlaneGeometry(40, 5), wallMat); wallLeftTop.rotation.y = Math.PI/2; wallLeftTop.position.set(-15, 12.5, 0); wallLeftTop.receiveShadow = true; group.add(wallLeftTop);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), wallMat); ceiling.rotation.x = Math.PI/2; ceiling.position.set(0, 15, 0); group.add(ceiling);

    // Teralis Jendela Kiri
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 });
    for(let z=-15; z<=15; z+=5) { 
        const barV = new THREE.Mesh(new THREE.BoxGeometry(0.15, 9, 0.15), frameMat); barV.position.set(-15, 5.5, z); barV.castShadow = true; group.add(barV); 
    }
    for(let y=1.2; y<=10; y+=3) {
        const barH = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 40), frameMat); barH.position.set(-15, y, 0); barH.castShadow = true; group.add(barH);
    }

    // Pemandangan Kota Metropolis Default (Siang)
    const skyMat = new THREE.MeshBasicMaterial({ map: cityDayTex });
    const skyBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(160, 80), skyMat);
    skyBackdrop.rotation.y = Math.PI/2; 
    skyBackdrop.position.set(-30, 5, 0); 
    skyBackdrop.name = "skyBackdrop"; 
    group.add(skyBackdrop);
};

// --- INISIALISASI SCENE A: RUANG KANTOR YANG SANGAT REALISTIS ---
const initOffice = () => {
    createCommonEnv(sceneGroups.office);
    
    // Karpet Meja Biru Terang
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshStandardMaterial({ color: 0x547a9e, roughness: 0.9 }));
    carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.01, -1.5); carpet.receiveShadow = true;
    
    // Meja Kerja Putih Modern
    const deskMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.05, 2.0), deskMat);
    desk.position.set(0, 1.0, -1.5); desk.castShadow = true; desk.receiveShadow = true;
    const legMat = new THREE.MeshStandardMaterial({ color: 0x2f3640, roughness: 0.6 });
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 1.8), legMat); legL.position.set(-2.0, 0.5, -1.5);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 1.8), legMat); legR.position.set(2.0, 0.5, -1.5);
    
    // Kursi Kantor Modern (Warna Abu-Abu Cerah & Frame Metalik)
    const chairMat = new THREE.MeshStandardMaterial({color: 0x7f8c8d, roughness: 0.6}); 
    const chairFrameMat = new THREE.MeshStandardMaterial({color: 0xbdc3c7, metalness: 0.5, roughness: 0.5}); 
    const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1), chairFrameMat); chairBase.position.set(0, 0.05, -0.2); chairBase.castShadow = true;
    const chairPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5), chairFrameMat); chairPole.position.set(0, 0.3, -0.2); chairPole.castShadow = true;
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.7), chairMat); chairSeat.position.set(0, 0.6, -0.2); chairSeat.castShadow = true; chairSeat.receiveShadow = true;
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.1), chairMat); chairBack.position.set(0, 1.0, 0.1); chairBack.castShadow = true; chairBack.receiveShadow = true;
    
    // Monitor PC
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(0, 1.025, -2.0);
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.4), legMat);
    const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4), legMat); standPole.position.set(0, 0.2, -0.1);
    const screenBack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 0.05), new THREE.MeshStandardMaterial({ color: 0x111111 })); screenBack.position.set(0, 0.6, 0);
    const screenFront = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.95), new THREE.MeshStandardMaterial({ color: 0x0984e3, emissive: 0x0984e3, emissiveIntensity: 0.3 })); 
    screenFront.position.set(0, 0.6, 0.026);
    monitorGroup.add(standBase, standPole, screenBack, screenFront);
    
    // Keyboard & Mouse
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.3), new THREE.MeshStandardMaterial({ color: 0x95a5a6 })); kb.position.set(-0.2, 1.035, -1.2);
    const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.15), new THREE.MeshStandardMaterial({ color: 0x2f3640 })); mouse.position.set(0.5, 1.035, -1.2);
    
    // Cangkir Kopi (Mug)
    const mugMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.15, 16), mugMat);
    mug.position.set(1.2, 1.1, -1.4); mug.castShadow = true;
    const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 16), new THREE.MeshBasicMaterial({color: 0x3e2723}));
    coffee.position.set(1.2, 1.101, -1.4); 

    // Tumpukan Dokumen Kerja
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xf5f6fa });
    const papers = new THREE.Group();
    for(let i=0; i<3; i++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.01, 0.6), paperMat);
        p.position.set(1.5, 1.03 + (i * 0.015), -1.8); p.rotation.y = (Math.random() - 0.5) * 0.2; p.castShadow = true; papers.add(p);
    }

    // Rak Buku Kayu Realistis di Dinding Belakang Kanan
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(6, 0, -14); 
    shelfGroup.rotation.y = -Math.PI / 6;
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.8 }); 
    const leftBoard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5, 1), woodMat); leftBoard.position.set(-1.5, 2.5, 0); leftBoard.castShadow = true;
    const rightBoard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5, 1), woodMat); rightBoard.position.set(1.5, 2.5, 0); rightBoard.castShadow = true;
    const topBoard = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.1, 1), woodMat); topBoard.position.set(0, 5, 0); topBoard.castShadow = true;
    const bottomBoard = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.1, 1), woodMat); bottomBoard.position.set(0, 0.05, 0); bottomBoard.castShadow = true;
    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(3.1, 5, 0.05), new THREE.MeshStandardMaterial({color: 0x5c3a21})); backBoard.position.set(0, 2.5, -0.47);
    shelfGroup.add(leftBoard, rightBoard, topBoard, bottomBoard, backBoard);

    // Buku-buku Berwarna di dalam Rak
    const bookColors = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0x9b59b6, 0xecf0f1, 0x34495e];
    for(let y=1.2; y<5; y+=1.2) {
        const shelfLayer = new THREE.Mesh(new THREE.BoxGeometry(3, 0.05, 0.9), woodMat); shelfLayer.position.set(0, y, 0); shelfLayer.castShadow = true; shelfGroup.add(shelfLayer);
        let bookX = -1.3;
        while(bookX < 1.3) {
            if(Math.random() > 0.3) { 
                const bThick = 0.05 + Math.random() * 0.1; const bHeight = 0.5 + Math.random() * 0.3;
                const book = new THREE.Mesh(new THREE.BoxGeometry(bThick, bHeight, 0.6), new THREE.MeshStandardMaterial({color: bookColors[Math.floor(Math.random() * bookColors.length)], roughness: 0.6}));
                book.position.set(bookX + bThick/2, y + bHeight/2, 0.1); book.castShadow = true;
                if (Math.random() > 0.8 && bookX < 1.0) { book.rotation.z = -0.2; bookX += 0.2; }
                shelfGroup.add(book); bookX += bThick + 0.02;
            } else { bookX += 0.2; }
        }
    }

    // Tanaman Hias Potted Plant (Turun ke Lantai)
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-6, 0, -12); 
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.25, 0.8, 16), new THREE.MeshStandardMaterial({color: 0xecf0f1, roughness: 0.3})); pot.position.set(0, 0.4, 0); pot.castShadow = true;
    const leafMat = new THREE.MeshStandardMaterial({color: 0x27ae60, roughness: 0.8});
    const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 16), leafMat); leaf1.position.set(0, 1.2, 0); leaf1.castShadow = true;
    const leaf2 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), leafMat); leaf2.position.set(0.3, 1.5, 0.2); leaf2.castShadow = true;
    const leaf3 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), leafMat); leaf3.position.set(-0.3, 1.4, -0.2); leaf3.castShadow = true;
    plantGroup.add(pot, leaf1, leaf2, leaf3);

    // Whiteboard / Papan Tulis Medis di Dinding Kanan
    const whiteboardGroup = new THREE.Group();
    whiteboardGroup.position.set(14.9, 5, -5);
    whiteboardGroup.rotation.y = -Math.PI/2; 
    const wbFrame = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 0.1), new THREE.MeshStandardMaterial({color: 0xbdc3c7}));
    const wbBoard = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 3.8), new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.2})); wbBoard.position.z = 0.06;
    const chartLine1 = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.05), new THREE.MeshBasicMaterial({color: 0xe74c3c})); chartLine1.position.set(-1, 0, 0.07); chartLine1.rotation.z = 0.2;
    const chartLine2 = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.05), new THREE.MeshBasicMaterial({color: 0x3498db})); chartLine2.position.set(1, 0.5, 0.07); chartLine2.rotation.z = -0.1;
    whiteboardGroup.add(wbFrame, wbBoard, chartLine1, chartLine2);
    
    sceneGroups.office.add(desk, legL, legR, monitorGroup, kb, mouse, carpet, chairBase, chairPole, chairSeat, chairBack, mug, coffee, papers, shelfGroup, plantGroup, whiteboardGroup);
};

// --- INISIALISASI SCENE B: PAPAN SNELLEN (Diperbaiki & Proporsional) ---
const initSnellen = () => {
    createCommonEnv(sceneGroups.snellen);
    const boardMat = new THREE.MeshBasicMaterial({ map: createSnellenTexture(), side: THREE.DoubleSide });
    // Proporsi lebih ramping persis papan rumah sakit (1.4 x 2.8)
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.8), boardMat);
    board.position.set(0, 1.8, -4.89); 
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.9, 0.1), new THREE.MeshStandardMaterial({ color: 0x222222 }));
    frame.position.set(0, 1.8, -4.95);
    sceneGroups.snellen.add(board, frame);
};

// --- INISIALISASI SCENE C: BUKU BACAAN REALISTIS (Full Teks) ---
const initReading = () => {
    createCommonEnv(sceneGroups.reading);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.1, 1.8), new THREE.MeshStandardMaterial({ color: 0x34495e }));
    desk.position.set(0, 1.2, 0); desk.rotation.x = Math.PI / 8; 
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, 1.25, 0); bookGroup.rotation.x = Math.PI / 8;
    const cover = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 1.2), new THREE.MeshStandardMaterial({ color: 0x8b0000 }));
    const pages = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.04, 1.1), new THREE.MeshStandardMaterial({ color: 0xffffff })); pages.position.y = 0.04;
    const texPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 1.08), new THREE.MeshBasicMaterial({ map: createBookTexture() }));
    texPlane.position.y = 0.061; texPlane.rotation.x = -Math.PI / 2;
    bookGroup.add(cover, pages, texPlane);
    sceneGroups.reading.add(desk, bookGroup);
};

initOffice(); initSnellen(); initReading();
scene.add(sceneGroups.office);

// --- 4. POST-PROCESSING (PIPELINE) ---
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const cataractPass = new ShaderPass({
    uniforms: { 'tDiffuse': { value: null }, 'resolution': { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }, 'blurAmount': { value: 0.0 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: cataractFrag
});
composer.addPass(cataractPass);

const amdPass = new ShaderPass({
    uniforms: { 'tDiffuse': { value: null }, 'distortionStrength': { value: 0.0 }, 'scotomaRadius': { value: 0.0 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: amdFrag
});
composer.addPass(amdPass);

const glaucomaPass = new ShaderPass({
    uniforms: { 'tDiffuse': { value: null }, 'maskRadius': { value: 1.5 }, 'smoothWidth': { value: 0.15 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: glaucomaFrag
});
composer.addPass(glaucomaPass);

document.getElementById('objectSelector').addEventListener('change', (e) => {
    Object.values(sceneGroups).forEach(g => scene.remove(g));
    scene.add(sceneGroups[e.target.value]);
    
    if (e.target.value === 'snellen') {
        camera.position.set(0, 1.7, 0.5); controls.target.set(0, 1.7, -4.9);    
    } else if (e.target.value === 'reading') {
        camera.position.set(0, 2.2, 1.5); controls.target.set(0, 1.2, 0);       
    } else {
        camera.position.set(0, 1.7, 4.5); controls.target.set(0, 1.2, 0);       
    }
    controls.update();
});

// --- 5. LOGIKA UPDATE ---
const updateDisease = () => {
    // 1. Mengambil Input Waktu dari Slider
    const year = parseFloat(document.getElementById('timeSlider').value);
    // Status Centang Penyakit (Aktif/Tidak)
    const isGlaucoma = document.getElementById('checkGlaucoma').checked;
    const isCataract = document.getElementById('checkCataract').checked;
    const isAMD = document.getElementById('checkAMD').checked;

    // 2. Model Matematika: Exponential Decay
    const k = 0.5;
    let progress = (Math.exp(k * year) - 1.0) / (Math.exp(k * 10.0) - 1.0);
    progress = Math.min(Math.max(progress, 0.0), 1.0); // Memastikan nilai (P) selalu 0.0 s/d 1.0


    // 3. Distribusi Parameter ke 3 Jenis Penyakit

    // A. GLAUKOMA (Tunnel Vision / Penyempitan Lapang Pandang)
    // Manusia normal = 180 derajat. Sisa pandangan dihitung eksponensial.
    const currentVF = 180.0 - (progress * 170.0);
    // Mengonversi Derajat Visual Field ke Mask Radius untuk Shader GPU
    let maskRadius = 1.5 * (currentVF / 180.0);
    if (!isGlaucoma) maskRadius = 1.5; // Kembalikan ke normal jika tidak dicentang
    glaucomaPass.uniforms.maskRadius.value = maskRadius;

    // B. KATARAK (Blurring / Penurunan Ketajaman Visus)
    // Snellen Acuity normal = 1.00 (20/20). Visus minimal diatur 0.05.
    const currentVA = 1.0 - (0.95 * progress);
    // Mengonversi nilai VA ke intensitas hamburan cahaya (Gaussian Sigma)
    let sigma = 6.0 * Math.pow((1.0 - currentVA), 2);
    if (!isCataract) sigma = 0.0;
    cataractPass.uniforms.blurAmount.value = sigma;

    // C. AMD / Makulopati (Metamorphopsia & Scotoma)
    // Distorsi (Garis melengkung) baru terjadi jika progresi lebih dari tahun ke-2
    let distStr = (year > 2) ? (year - 2) / 8.0 : 0.0;
    // Scotoma (Bintik hitam pusat) baru muncul jika progresi lebih dari tahun ke-5
    let scotomaSize = (year > 5) ? ((year - 5) / 5.0) * 0.15 : 0.0;
    if (!isAMD) { distStr = 0.0; scotomaSize = 0.0; }
    amdPass.uniforms.distortionStrength.value = distStr * 2.0;
    amdPass.uniforms.scotomaRadius.value = scotomaSize;

    document.getElementById('debug-year').innerText = year.toFixed(1);
    document.getElementById('debug-vf').innerText = isGlaucoma ? currentVF.toFixed(1) : "OFF";
    document.getElementById('debug-radius').innerText = isGlaucoma ? maskRadius.toFixed(3) : "OFF";
    document.getElementById('debug-va').innerText = isCataract ? currentVA.toFixed(2) : "OFF";
    document.getElementById('debug-sigma').innerText = isCataract ? sigma.toFixed(3) : "OFF";
    document.getElementById('debug-dist').innerText = isAMD ? (distStr * 2.0).toFixed(2) : "OFF";
    document.getElementById('debug-scotoma').innerText = isAMD ? scotomaSize.toFixed(3) : "OFF";
    
    document.getElementById('yearDisplay').innerText = `Year: ${year}`;
    const badge = document.getElementById('diagnosisDisplay');
    if (year > 2 && (isGlaucoma || isCataract || isAMD)) {
         badge.innerText = "Symptom Active"; badge.style.color = "red";
    } else {
         badge.innerText = "Healthy / Inactive"; badge.style.color = "#00d2ff";
    }
};

const updateEnvironment = () => {
    const mainVal = parseFloat(document.getElementById('mainLightSlider').value);
    const ambVal = parseFloat(document.getElementById('ambientLightSlider').value);
    mainLight.intensity = mainVal;
    hemiLight.intensity = ambVal; 
    ambientLight.intensity = ambVal * 0.6; 
};

// --- 6. EVENT LISTENERS ---
document.getElementById('timeSlider').addEventListener('input', updateDisease);
document.getElementById('checkGlaucoma').addEventListener('change', updateDisease);
document.getElementById('checkCataract').addEventListener('change', updateDisease);
document.getElementById('checkAMD').addEventListener('change', updateDisease);

document.getElementById('mainLightSlider').addEventListener('input', updateEnvironment);
document.getElementById('ambientLightSlider').addEventListener('input', updateEnvironment);

// TEMA SIANG DAN MALAM YANG REALISTIS
document.getElementById('bgSelector').addEventListener('change', (e) => {
    const theme = e.target.value;
    let isNight = theme === 'night';

    // Ganti tekstur kota di latar belakang secara dinamis
    [sceneGroups.office, sceneGroups.snellen, sceneGroups.reading].forEach(group => {
        group.children.forEach(child => {
            if (child.name === "skyBackdrop") {
                child.material.map = isNight ? cityNightTex : cityDayTex;
                child.material.needsUpdate = true;
            }
        });
    });

    if (theme === 'default') {
        document.getElementById('mainLightSlider').value = 1.5;
        document.getElementById('ambientLightSlider').value = 1.0; 
    } else if (theme === 'day') {
        document.getElementById('mainLightSlider').value = 2.0; 
        document.getElementById('ambientLightSlider').value = 1.2;
    } else if (theme === 'night') {
        document.getElementById('mainLightSlider').value = 0.0; 
        document.getElementById('ambientLightSlider').value = 0.4; 
    } else if (theme === 'highContrast') {
        document.getElementById('mainLightSlider').value = 2.5;
        document.getElementById('ambientLightSlider').value = 1.5;
    }
    updateEnvironment();
});

document.getElementById('btnExport').addEventListener('click', () => {
    const year = document.getElementById('debug-year').innerText;
    const vf = document.getElementById('debug-vf').innerText;
    const va = document.getElementById('debug-va').innerText;
    const sigma = document.getElementById('debug-sigma').innerText;
    const dist = document.getElementById('debug-dist').innerText;
    const scotoma = document.getElementById('debug-scotoma').innerText;
    const reportText = `DATA SIMULASI VISUS - TAHUN KE-${year}\n-----------------------------------\n1. Parameter Waktu (Model: Exponential Decay)\n   - Laju Waktu (t) : ${year} Tahun\n\n2. Glaukoma (Parameter Spasial)\n   - Visual Field   : ${vf} Derajat\n\n3. Katarak (Parameter Optik)\n   - Visual Acuity  : ${va} (Snellen Decimal)\n   - Gaussian Sigma : ${sigma}\n\n4. AMD (Parameter Geometri)\n   - Distorsi Makula: ${dist} Amplitudo\n   - Ukuran Scotoma : ${scotoma}\n-----------------------------------`;
    alert("Data berhasil diekstraksi!\nBerikut data yang sudah diekstraksi:\n\n" + reportText);
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
    cataractPass.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
});

updateDisease();
updateEnvironment();

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    composer.render();
}
animate();