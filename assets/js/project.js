// --- Mobile Menu Toggle ---
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".main-nav");

if(menuToggle && navMenu) {
  const closeMenu = () => {
    navMenu.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", event => {
    if (!navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navMenu.classList.contains("active")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener("scroll", () => {
    if (window.innerWidth <= 768) closeMenu();
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMenu();
  });
}

// --- Counter Animation ---
const counters = document.querySelectorAll('.count');
const speed = 200;

const animateCounters = () => {
  counters.forEach(counter => {
    const updateCount = () => {
      const target = +counter.getAttribute('data-target');
      const count = +counter.innerText;
      const increment = Math.ceil(target / speed);

      if (count < target) {
        counter.innerText = count + increment;
        setTimeout(updateCount, 30);
      } else {
        counter.innerText = target;
      }
    };
    updateCount();
  });
};

let started = false;
window.addEventListener("scroll", () => {
  const section = document.querySelector(".counter-section");
  if (!section) return;
  const sectionTop = section.getBoundingClientRect().top;
  const triggerPoint = window.innerHeight - 100;

  if (sectionTop < triggerPoint && !started) {
    animateCounters();
    started = true;
  }
});


// --- Ultimate "WOW" 3D Realistic Solar System Background ---
const canvas = document.getElementById('bg-canvas');
if(canvas) {
    const scene = new THREE.Scene();
    
    // Camera setup - dynamic angling
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 5000);
    camera.position.set(0, 40, 80); // Cinematic wide view
    camera.lookAt(0, 0, 0);

    // Optimize renderer dynamically based on device
    const isMobile = window.innerWidth < 768 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    // Antialiasing disabled on mobile for better performance
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // Reduce pixel ratio limit for mobile to save GPU fill rate
    renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 1.5));
    
    // Make shadows much lighter weight
    renderer.shadowMap.enabled = !isMobile; // Disable shadows on mobile to drastically improve performance
    renderer.shadowMap.type = THREE.PCFShadowMap; // Use faster PCF rather than PCFSoft
    // Tone mapping for realistic cinematic exposure
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    // --- Texture Loading ---
    const textureLoader = new THREE.TextureLoader();
    const basePath = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/';
    
    const texSun = textureLoader.load(basePath + 'sun.jpg');
    const texMercury = textureLoader.load(basePath + 'mercury.jpg');
    const texVenus = textureLoader.load(basePath + 'venus_surface.jpg');
    
    // High-res Earth maps
    const texEarth = textureLoader.load(basePath + 'earth_atmos_2048.jpg');
    const texEarthSpec = textureLoader.load(basePath + 'earth_specular_2048.jpg');
    const texEarthNorm = textureLoader.load(basePath + 'earth_normal_2048.jpg');
    const texEarthClouds = textureLoader.load(basePath + 'earth_clouds_1024.png');
    
    const texMars = textureLoader.load(basePath + 'mars_1k_color.jpg');
    const texMarsNorm = textureLoader.load(basePath + 'mars_1k_normal.jpg');
    const texJupiter = textureLoader.load(basePath + 'jupiter.jpg');
    const texSaturn = textureLoader.load(basePath + 'saturn.jpg');
    const texSaturnRing = textureLoader.load(basePath + 'saturn_ring_alpha.png');
    const texUranus = textureLoader.load(basePath + 'uranus.jpg');
    const texNeptune = textureLoader.load(basePath + 'neptune.jpg');
    const texMoon = textureLoader.load(basePath + 'moon_1024.jpg');

    // --- Dynamic Space Environment (Galactic Background) ---
    // Deep space dark ambient light
    const ambientLight = new THREE.AmbientLight(0x0a0a1a, 0.05); 
    scene.add(ambientLight);
    
    // The Sun emits powerful light which casts realistic shadows
    const sunLight = new THREE.PointLight(0xfffaec, 8, 800);
    sunLight.position.set(0, 0, 0);
    sunLight.castShadow = true;
    // Lower shadow map size significantly for better performance
    sunLight.shadow.mapSize.width = 512; 
    sunLight.shadow.mapSize.height = 512;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 150;
    sunLight.shadow.bias = -0.001; // Prevent shadow acne effectively
    scene.add(sunLight);

    const solarSystemGroup = new THREE.Group();
    scene.add(solarSystemGroup);

    // --- The Sun (Intense glowing star effect) ---
    const planetSegments = isMobile ? 16 : 32; // Lower geometry complexity
    const sunGeo = new THREE.SphereGeometry(6, planetSegments, planetSegments);
    const sunMat = new THREE.MeshBasicMaterial({ map: texSun }); 
    const sun = new THREE.Mesh(sunGeo, sunMat);
    solarSystemGroup.add(sun);

    // Multi-layered corona simulating bloom and lens flare
    const glows = [
        { size: 6.3, color: 0xffeebb, opacity: 0.5 },
        { size: 7.0, color: 0xffaa00, opacity: 0.3 },
        { size: 9.0, color: 0xff5500, opacity: 0.15 },
        { size: 14.0, color: 0xff3300, opacity: 0.05 }
    ];
    const glowMeshes = [];
    glows.forEach(g => {
        const glowMat = new THREE.MeshBasicMaterial({
            color: g.color,
            transparent: true,
            opacity: g.opacity,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide
        });
        const glowMesh = new THREE.Mesh(new THREE.SphereGeometry(g.size, planetSegments, planetSegments), glowMat);
        sun.add(glowMesh);
        glowMeshes.push(glowMesh);
    });

    // Custom atmospheric Fresnel shader for realistic planet halos (like Earth)
    const atmosphericVertexShader = `
        varying vec3 vNormal;
        varying vec3 vPositionNormal;
        void main() {
            vNormal = normalize(normalMatrix * normal);
            vPositionNormal = normalize((modelViewMatrix * vec4(position, 1.0)).xyz);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `;
    const atmosphericFragmentShader = `
        uniform vec3 glowColor;
        uniform float coefficient;
        uniform float power;
        varying vec3 vNormal;
        varying vec3 vPositionNormal;
        void main() {
            float intensity = pow(coefficient - dot(vNormal, vPositionNormal), power);
            gl_FragColor = vec4(glowColor, intensity);
        }
    `;

    // --- Planet Construction (PBR Materials) ---
    const planetData = [
        // Realistic sizes and cinematic scales
        { name: "Mercury", map: texMercury, dist: 14, size: 0.4, speed: 0.04, rot: 0.02, rough: 0.9, metal: 0.1 },
        { name: "Venus", map: texVenus, dist: 20, size: 0.8, speed: 0.015, rot: 0.01, rough: 0.6, metal: 0.0, atmosColor: 0xffddaa },
        { name: "Earth", map: texEarth, dist: 28, size: 1.0, speed: 0.01, rot: 0.015, isEarth: true },
        { name: "Mars", map: texMars, dist: 38, size: 0.55, speed: 0.008, rot: 0.015, rough: 0.8, metal: 0.2, norm: texMarsNorm },
        { name: "Jupiter", map: texJupiter, dist: 55, size: 2.8, speed: 0.002, rot: 0.04, rough: 0.5, metal: 0.0 },
        { name: "Saturn", map: texSaturn, dist: 72, size: 2.3, speed: 0.0009, rot: 0.03, rough: 0.5, metal: 0.0, hasRings: true },
        { name: "Uranus", map: texUranus, dist: 85, size: 1.5, speed: 0.0004, rot: 0.02, rough: 0.4, metal: 0.1 },
        { name: "Neptune", map: texNeptune, dist: 98, size: 1.4, speed: 0.0001, rot: 0.02, rough: 0.3, metal: 0.1 }
    ];

    const planets = [];
    let earthClouds = null;

    planetData.forEach((data) => {
        // Orbit Path (More Subtle)
        const pathGeo = new THREE.RingGeometry(data.dist - 0.05, data.dist + 0.05, 128);
        const pathMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.04, side: THREE.DoubleSide });
        const pathLine = new THREE.Mesh(pathGeo, pathMat);
        pathLine.rotation.x = Math.PI / 2;
        solarSystemGroup.add(pathLine);

        // Planet using standard material for accurate light response
        const pGeo = new THREE.SphereGeometry(data.size, planetSegments, planetSegments);
        let pMat;
        
        if (data.isEarth) {
            pMat = new THREE.MeshStandardMaterial({ 
                map: data.map,
                roughnessMap: texEarthSpec,
                normalMap: texEarthNorm,
                normalScale: new THREE.Vector2(0.5, 0.5),
                roughness: 0.8,
                metalness: 0.1
            });
        } else {
            pMat = new THREE.MeshStandardMaterial({ 
                map: data.map,
                roughness: data.rough,
                metalness: data.metal,
                normalMap: data.norm || null
            });
        }

        const planet = new THREE.Mesh(pGeo, pMat);
        planet.position.x = data.dist;
        planet.castShadow = true;
        planet.receiveShadow = true;
        
        // Advanced Atmosphere implementation
        if (data.isEarth || data.atmosColor) {
            // Edge Fresnel Glow
            const atmosMat = new THREE.ShaderMaterial({
                vertexShader: atmosphericVertexShader,
                fragmentShader: atmosphericFragmentShader,
                uniforms: {
                    glowColor: { type: "c", value: new THREE.Color(data.isEarth ? 0x4488ff : data.atmosColor) },
                    coefficient: { value: 0.6 },
                    power: { value: 2.0 }
                },
                transparent: true,
                blending: THREE.AdditiveBlending,
                side: THREE.BackSide
            });
            const atmosMesh = new THREE.Mesh(new THREE.SphereGeometry(data.size * 1.15, planetSegments, planetSegments), atmosMat);
            planet.add(atmosMesh);

            // Cloud layer specific to Earth
            if (data.isEarth) {
                const cloudGeo = new THREE.SphereGeometry(data.size * 1.015, planetSegments, planetSegments);
                const cloudMat = new THREE.MeshStandardMaterial({
                    map: texEarthClouds,
                    transparent: true,
                    opacity: 0.9,
                    blending: THREE.NormalBlending,
                    side: THREE.DoubleSide,
                    depthWrite: false
                });
                earthClouds = new THREE.Mesh(cloudGeo, cloudMat);
                earthClouds.receiveShadow = true; 
                planet.add(earthClouds);
                
                // Earth Moon
                const moonGeo = new THREE.SphereGeometry(data.size * 0.27, 16, 16);
                const moonMat = new THREE.MeshStandardMaterial({ map: texMoon, roughness: 1.0, metalness: 0.0 });
                const moon = new THREE.Mesh(moonGeo, moonMat);
                moon.castShadow = true;
                moon.receiveShadow = true;
                moon.position.x = data.size * 3.5; 

                const moonOrbit = new THREE.Group();
                moonOrbit.add(moon);
                planet.add(moonOrbit); 
                data.moonOrbit = moonOrbit; // save ref for animation
            }
        }

        // Realistic Rings for Saturn
        if (data.hasRings) {
            const ringGeo = new THREE.RingGeometry(data.size * 1.3, data.size * 2.5, isMobile ? 64 : 128);
            const ringMat = new THREE.MeshStandardMaterial({ 
                map: texSaturnRing,
                side: THREE.DoubleSide, 
                transparent: true, 
                opacity: 0.95,
                roughness: 0.6,
                metalness: 0.1,
                alphaTest: 0.1
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.rotation.x = Math.PI / 2 + 0.3; 
            ring.castShadow = true;
            ring.receiveShadow = true;
            
            ring.customDepthMaterial = new THREE.MeshDepthMaterial({
                depthPacking: THREE.RGBADepthPacking,
                map: texSaturnRing,
                alphaTest: 0.5
            });

            planet.add(ring);
        }

        const orbit = new THREE.Group();
        orbit.rotation.y = Math.random() * Math.PI * 2;
        orbit.add(planet);
        
        solarSystemGroup.add(orbit);
        planets.push({ mesh: planet, orbit: orbit, speed: data.speed, rot: data.rot, extra: data });
    });

    // --- InstancedMesh Asteroid Belt ---
    const asteroidCount = isMobile ? 300 : 1000;
    const astGeo = new THREE.DodecahedronGeometry(0.1, 0); // No extra subdivisions
    const astMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.9 });
    const asteroidBelt = new THREE.InstancedMesh(astGeo, astMat, asteroidCount);
    
    const dummy = new THREE.Object3D();
    for (let i = 0; i < asteroidCount; i++) {
        const radius = 43 + Math.random() * 8; 
        const angle = Math.random() * Math.PI * 2;
        const yOffset = (Math.random() - 0.5) * 2.5;

        dummy.position.set(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius);
        dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        
        const scale = 0.2 + Math.random() * 0.8;
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        
        asteroidBelt.setMatrixAt(i, dummy.matrix);
    }
    asteroidBelt.castShadow = true;
    asteroidBelt.receiveShadow = true;
    solarSystemGroup.add(asteroidBelt);

    // --- Space Environment (Dynamic Stars & Dust) ---
    const starfieldGeo = new THREE.SphereGeometry(2000, 32, 32);
    const starfieldMat = new THREE.MeshBasicMaterial({ color: 0x010103, side: THREE.BackSide });
    scene.add(new THREE.Mesh(starfieldGeo, starfieldMat));

    const starsGeo = new THREE.BufferGeometry();
    const starsCount = isMobile ? 800 : 2500;
    const starsPos = new Float32Array(starsCount * 3);
    const starsColors = new Float32Array(starsCount * 3);
    
    for(let i=0; i < starsCount * 3; i+=3) {
        const r = 800 + Math.random() * 1000; 
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos((Math.random() * 2) - 1);
        starsPos[i] = r * Math.sin(phi) * Math.cos(theta);
        starsPos[i+1] = r * Math.sin(phi) * Math.sin(theta);
        starsPos[i+2] = r * Math.cos(phi);

        const colTypes = [ [1,1,1], [0.7,0.8,1], [1,0.8,0.6] ];
        const col = colTypes[Math.floor(Math.random() * colTypes.length)];
        starsColors[i] = col[0];
        starsColors[i+1] = col[1];
        starsColors[i+2] = col[2];
    }
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starsPos, 3));
    starsGeo.setAttribute('color', new THREE.BufferAttribute(starsColors, 3));
    const starsMat = new THREE.PointsMaterial({ size: 0.8, vertexColors: true, transparent: true, opacity: 0.9 });
    const stars = new THREE.Points(starsGeo, starsMat);
    scene.add(stars);

    const dustGeo = new THREE.BufferGeometry();
    const dustCount = isMobile ? 150 : 500;
    const dustPos = new Float32Array(dustCount * 3);
    for(let i=0; i < dustCount * 3; i+=3) {
        dustPos[i] = (Math.random() - 0.5) * 300;
        dustPos[i+1] = (Math.random() - 0.5) * 200;
        dustPos[i+2] = (Math.random() - 0.5) * 300;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0x4488ff, size: 0.4, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending });
    const spaceDust = new THREE.Points(dustGeo, dustMat);
    scene.add(spaceDust);

    // --- Cinematic Interactivity & Animation ---
    let mouseX = 0;
    let mouseY = 0;
    let targetCameraX = 0;
    let targetCameraY = 40;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) - 0.5;
        mouseY = (event.clientY / window.innerHeight) - 0.5;
    });
    document.addEventListener('touchmove', (event) => {
        if(event.touches.length > 0) {
            mouseX = (event.touches[0].clientX / window.innerWidth) - 0.5;
            mouseY = (event.touches[0].clientY / window.innerHeight) - 0.5;
        }
    });

    const clock = new THREE.Clock();

    const tick = () => {
        const elapsedTime = clock.getElapsedTime();

        sun.rotation.y = elapsedTime * 0.02;
        glowMeshes.forEach((g, idx) => {
            g.scale.setScalar(1 + Math.sin(elapsedTime * (1.5 - idx * 0.3)) * 0.015);
        });

        planets.forEach(p => {
            p.orbit.rotation.y += p.speed; 
            p.mesh.rotation.y += p.rot;    
            if (p.extra && p.extra.moonOrbit) {
                p.extra.moonOrbit.rotation.y += 0.05;
            }
        });

        if(earthClouds) {
            earthClouds.rotation.y += 0.002;
        }

        asteroidBelt.rotation.y = elapsedTime * 0.003;

        spaceDust.rotation.y = elapsedTime * 0.002;
        spaceDust.rotation.x = Math.sin(elapsedTime * 0.05) * 0.01;

        solarSystemGroup.rotation.z = Math.sin(elapsedTime * 0.1) * 0.03;

        const maxPan = 20;
        targetCameraX = mouseX * maxPan;
        targetCameraY = 40 + (-mouseY * maxPan * 0.8);

        camera.position.x += (targetCameraX - camera.position.x) * 0.03;
        camera.position.y += (targetCameraY - camera.position.y) * 0.03;
        
        solarSystemGroup.rotation.x += (mouseY * 0.1 - solarSystemGroup.rotation.x) * 0.05;
        solarSystemGroup.rotation.y += (mouseX * 0.15 - solarSystemGroup.rotation.y) * 0.05;

        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
        requestAnimationFrame(tick);
    };

    tick();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}