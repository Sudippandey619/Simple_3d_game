import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { VehicleConfig } from './VehicleSelector';
import { YouTubeAudio } from './YouTubeAudio';

export type GameMode = 'endless' | 'parking' | 'timetrial' | 'mission';

export interface GameStats {
  score: number;
  speed: number;
  distance: number;
  collisions: number;
  coins: number;
  checkpoints?: number;
  timeRemaining?: number;
  mission?: string;
  parkingAccuracy?: number;
}

export interface PowerUp {
  type: 'speed' | 'shield' | 'magnet' | 'slowmo';
  mesh: THREE.Group;
  position: THREE.Vector3;
}

export interface Collectible {
  type: 'coin' | 'star';
  mesh: THREE.Mesh;
  position: THREE.Vector3;
  rotation: number;
}

interface DrivingGameProps {
  onStatsUpdate: (stats: GameStats) => void;
  onGameComplete?: (finalScore: number) => void;
  gameMode: GameMode;
  vehicle: VehicleConfig;
  vehicleColor: number;
}

export function DrivingGame({
  onStatsUpdate,
  onGameComplete,
  gameMode,
  vehicle,
  vehicleColor,
}: DrivingGameProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [message, setMessage] = useState('');
  
  // Use refs to avoid re-renders
  const onStatsUpdateRef = useRef(onStatsUpdate);
  const onGameCompleteRef = useRef(onGameComplete);
  const gameOverRef = useRef(false);
  
  // Update refs when callbacks change
  useEffect(() => {
    onStatsUpdateRef.current = onStatsUpdate;
  }, [onStatsUpdate]);
  
  useEffect(() => {
    onGameCompleteRef.current = onGameComplete;
  }, [onGameComplete]);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 50, 200);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    // PCFShadowMap is the default, so we don't need to set it explicitly
    mountRef.current.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Ground/Road
    const roadWidth = 12;
    const roadLength = 400;
    const roadGeometry = new THREE.PlaneGeometry(roadWidth, roadLength);
    const roadMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,
      roughness: 0.8,
    });
    const road = new THREE.Mesh(roadGeometry, roadMaterial);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    scene.add(road);

    // Road sides (grass)
    const grassGeometry = new THREE.PlaneGeometry(100, roadLength);
    const grassMaterial = new THREE.MeshStandardMaterial({
      color: 0x228b22,
      roughness: 0.9,
    });

    const grassLeft = new THREE.Mesh(grassGeometry, grassMaterial);
    grassLeft.rotation.x = -Math.PI / 2;
    grassLeft.position.x = -roadWidth / 2 - 50;
    grassLeft.receiveShadow = true;
    scene.add(grassLeft);

    const grassRight = new THREE.Mesh(grassGeometry, grassMaterial);
    grassRight.rotation.x = -Math.PI / 2;
    grassRight.position.x = roadWidth / 2 + 50;
    grassRight.receiveShadow = true;
    scene.add(grassRight);

    // Lane markings
    const laneMarkings: THREE.Mesh[] = [];
    const markingGeometry = new THREE.PlaneGeometry(0.3, 2);
    const markingMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.5,
    });

    for (let i = 0; i < 3; i++) {
      const laneX = -roadWidth / 3 + (i * roadWidth) / 3;
      for (let j = -100; j < 100; j += 6) {
        const marking = new THREE.Mesh(markingGeometry, markingMaterial);
        marking.rotation.x = -Math.PI / 2;
        marking.position.set(laneX, 0.02, j);
        scene.add(marking);
        laneMarkings.push(marking);
      }
    }

    // Create vehicle based on type
    function createVehicle(type: string, color: number): THREE.Group {
      const carGroup = new THREE.Group();
      const carBodyMaterial = new THREE.MeshStandardMaterial({
        color: color,
        metalness: 0.7,
        roughness: 0.3,
      });

      if (type === 'sports') {
        // Low, sleek sports car
        const carBodyGeometry = new THREE.BoxGeometry(1.8, 0.6, 3.8);
        const carBody = new THREE.Mesh(carBodyGeometry, carBodyMaterial);
        carBody.position.y = 0.4;
        carBody.castShadow = true;
        carGroup.add(carBody);

        const carRoofGeometry = new THREE.BoxGeometry(1.4, 0.4, 1.6);
        const carRoof = new THREE.Mesh(carRoofGeometry, carBodyMaterial);
        carRoof.position.y = 0.9;
        carRoof.position.z = -0.5;
        carRoof.castShadow = true;
        carGroup.add(carRoof);
      } else if (type === 'suv') {
        // Tall SUV
        const carBodyGeometry = new THREE.BoxGeometry(2.0, 1.0, 4.0);
        const carBody = new THREE.Mesh(carBodyGeometry, carBodyMaterial);
        carBody.position.y = 0.6;
        carBody.castShadow = true;
        carGroup.add(carBody);

        const carRoofGeometry = new THREE.BoxGeometry(1.8, 0.8, 2.5);
        const carRoof = new THREE.Mesh(carRoofGeometry, carBodyMaterial);
        carRoof.position.y = 1.3;
        carRoof.position.z = -0.2;
        carRoof.castShadow = true;
        carGroup.add(carRoof);
      } else if (type === 'truck') {
        // Pickup truck
        const carBodyGeometry = new THREE.BoxGeometry(2.0, 0.8, 3.0);
        const carBody = new THREE.Mesh(carBodyGeometry, carBodyMaterial);
        carBody.position.y = 0.5;
        carBody.position.z = 0.5;
        carBody.castShadow = true;
        carGroup.add(carBody);

        const cabGeometry = new THREE.BoxGeometry(1.8, 0.9, 1.8);
        const cab = new THREE.Mesh(cabGeometry, carBodyMaterial);
        cab.position.y = 1.0;
        cab.position.z = 1.2;
        cab.castShadow = true;
        carGroup.add(cab);

        const bedGeometry = new THREE.BoxGeometry(1.9, 0.4, 2.0);
        const bed = new THREE.Mesh(bedGeometry, carBodyMaterial);
        bed.position.y = 0.7;
        bed.position.z = -0.8;
        bed.castShadow = true;
        carGroup.add(bed);
      } else if (type === 'police') {
        // Police car
        const carBodyGeometry = new THREE.BoxGeometry(1.8, 0.8, 3.5);
        const carBody = new THREE.Mesh(carBodyGeometry, carBodyMaterial);
        carBody.position.y = 0.5;
        carBody.castShadow = true;
        carGroup.add(carBody);

        const carRoofGeometry = new THREE.BoxGeometry(1.6, 0.6, 2);
        const carRoof = new THREE.Mesh(carRoofGeometry, carBodyMaterial);
        carRoof.position.y = 1.1;
        carRoof.position.z = -0.3;
        carRoof.castShadow = true;
        carGroup.add(carRoof);

        // Police lights
        const lightGeometry = new THREE.BoxGeometry(0.8, 0.2, 0.3);
        const lightMaterialRed = new THREE.MeshStandardMaterial({
          color: 0xff0000,
          emissive: 0xff0000,
          emissiveIntensity: 2,
        });
        const lightMaterialBlue = new THREE.MeshStandardMaterial({
          color: 0x0000ff,
          emissive: 0x0000ff,
          emissiveIntensity: 2,
        });
        
        const lightBar = new THREE.Group();
        const redLight = new THREE.Mesh(lightGeometry, lightMaterialRed);
        redLight.position.x = -0.3;
        lightBar.add(redLight);
        
        const blueLight = new THREE.Mesh(lightGeometry, lightMaterialBlue);
        blueLight.position.x = 0.3;
        lightBar.add(blueLight);
        
        lightBar.position.y = 1.5;
        lightBar.position.z = -0.3;
        carGroup.add(lightBar);
      }

      // Windows
      const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x222222,
        metalness: 0.9,
        roughness: 0.1,
        transparent: true,
        opacity: 0.6,
      });

      const frontWindow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 0.5),
        windowMaterial
      );
      frontWindow.position.set(0, 1.1, 0.7);
      frontWindow.rotation.x = -0.3;
      carGroup.add(frontWindow);

      // Wheels
      const wheelGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.3, 16);
      const wheelMaterial = new THREE.MeshStandardMaterial({
        color: 0x111111,
        roughness: 0.8,
      });

      const wheelPositions = [
        [-1, 0.3, 1.2],
        [1, 0.3, 1.2],
        [-1, 0.3, -1.2],
        [1, 0.3, -1.2],
      ];

      wheelPositions.forEach(([x, y, z]) => {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, y, z);
        wheel.castShadow = true;
        carGroup.add(wheel);
      });

      return carGroup;
    }

    // Player car
    const carGroup = createVehicle(vehicle.type, vehicleColor);
    carGroup.position.set(0, 0, 20);
    scene.add(carGroup);

    // Traffic cars
    interface TrafficCar {
      mesh: THREE.Group;
      lane: number;
      speed: number;
    }
    const trafficCars: TrafficCar[] = [];

    function createTrafficCar(lane: number, zPosition: number): THREE.Group {
      const colors = [0x3366ff, 0xffaa00, 0x00ff00, 0xff00ff, 0x00ffff];
      const types = ['sports', 'suv', 'truck'];
      const randomType = types[Math.floor(Math.random() * types.length)];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      const trafficCar = createVehicle(randomType, randomColor);
      const laneX = (lane - 1) * (roadWidth / 3);
      trafficCar.position.set(laneX, 0, zPosition);
      return trafficCar;
    }

    // Power-ups
    const powerUps: PowerUp[] = [];

    function createPowerUp(type: PowerUp['type'], position: THREE.Vector3): THREE.Group {
      const group = new THREE.Group();
      
      const boxGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
      let material: THREE.MeshStandardMaterial;
      
      if (type === 'speed') {
        material = new THREE.MeshStandardMaterial({
          color: 0xff9900,
          emissive: 0xff9900,
          emissiveIntensity: 0.5,
        });
      } else if (type === 'shield') {
        material = new THREE.MeshStandardMaterial({
          color: 0x00ffff,
          emissive: 0x00ffff,
          emissiveIntensity: 0.5,
        });
      } else if (type === 'magnet') {
        material = new THREE.MeshStandardMaterial({
          color: 0xff00ff,
          emissive: 0xff00ff,
          emissiveIntensity: 0.5,
        });
      } else {
        material = new THREE.MeshStandardMaterial({
          color: 0xffff00,
          emissive: 0xffff00,
          emissiveIntensity: 0.5,
        });
      }
      
      const box = new THREE.Mesh(boxGeometry, material);
      box.position.y = 1;
      group.add(box);
      
      group.position.copy(position);
      return group;
    }

    // Collectibles
    const collectibles: Collectible[] = [];

    function createCollectible(type: 'coin' | 'star', position: THREE.Vector3): THREE.Mesh {
      let geometry: THREE.BufferGeometry;
      let material: THREE.MeshStandardMaterial;
      
      if (type === 'coin') {
        geometry = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16);
        material = new THREE.MeshStandardMaterial({
          color: 0xffd700,
          emissive: 0xffd700,
          emissiveIntensity: 0.8,
          metalness: 0.9,
        });
      } else {
        geometry = new THREE.OctahedronGeometry(0.5);
        material = new THREE.MeshStandardMaterial({
          color: 0xffff00,
          emissive: 0xffff00,
          emissiveIntensity: 1,
        });
      }
      
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(position);
      mesh.position.y = 1;
      mesh.castShadow = true;
      return mesh;
    }

    // Parking spots (for parking mode)
    const parkingSpots: THREE.Mesh[] = [];
    
    if (gameMode === 'parking') {
      for (let i = 0; i < 3; i++) {
        const spotGeometry = new THREE.PlaneGeometry(2.5, 4.5);
        const spotMaterial = new THREE.MeshStandardMaterial({
          color: 0xffff00,
          transparent: true,
          opacity: 0.5,
        });
        const spot = new THREE.Mesh(spotGeometry, spotMaterial);
        spot.rotation.x = -Math.PI / 2;
        const laneX = (i - 1) * (roadWidth / 3);
        spot.position.set(laneX, 0.03, -20);
        scene.add(spot);
        parkingSpots.push(spot);
      }
    }

    // Checkpoints (for time trial mode)
    const checkpoints: THREE.Mesh[] = [];
    
    if (gameMode === 'timetrial') {
      for (let i = 0; i < 10; i++) {
        const checkpointGeometry = new THREE.PlaneGeometry(roadWidth, 1);
        const checkpointMaterial = new THREE.MeshStandardMaterial({
          color: 0x00ff00,
          transparent: true,
          opacity: 0.5,
          emissive: 0x00ff00,
          emissiveIntensity: 0.3,
        });
        const checkpoint = new THREE.Mesh(checkpointGeometry, checkpointMaterial);
        checkpoint.rotation.x = -Math.PI / 2;
        checkpoint.position.set(0, 0.05, -30 - i * 40);
        scene.add(checkpoint);
        checkpoints.push(checkpoint);
      }
    }

    // Game state
    let playerSpeed = 0;
    let playerLane = 1;
    let targetLaneX = 0;
    let distance = 0;
    let score = 0;
    let coins = 0;
    let collisions = 0;
    let isGameOver = false;
    let activePowerUps: { type: string; endTime: number }[] = [];
    let checkpointsPassed = 0;
    let timeRemaining = gameMode === 'timetrial' ? 120 : gameMode === 'parking' ? 30 : 0;
    let missionProgress = 0;
    let currentMission = gameMode === 'mission' ? 'Collect 20 coins' : '';

    const keys: { [key: string]: boolean } = {};

    // Input handling
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = true;

      if (e.key.toLowerCase() === 'a' || e.key === 'ArrowLeft') {
        if (playerLane > 0) {
          playerLane--;
          targetLaneX = (playerLane - 1) * (roadWidth / 3);
        }
      }
      if (e.key.toLowerCase() === 'd' || e.key === 'ArrowRight') {
        if (playerLane < 2) {
          playerLane++;
          targetLaneX = (playerLane - 1) * (roadWidth / 3);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Camera position
    if (gameMode === 'parking') {
      camera.position.set(0, 15, 30);
      camera.lookAt(0, 0, -20);
    } else {
      camera.position.set(0, 8, 28);
      camera.lookAt(0, 0, 15);
    }

    // Spawn functions
    let spawnTimer = 0;
    const spawnInterval = 2;

    function spawnTraffic() {
      if (gameMode === 'parking') return;
      const lane = Math.floor(Math.random() * 3);
      const trafficCar = createTrafficCar(lane, -80);
      scene.add(trafficCar);
      trafficCars.push({
        mesh: trafficCar,
        lane,
        speed: 0.3 + Math.random() * 0.3,
      });
    }

    // Initial traffic
    if (gameMode !== 'parking') {
      for (let i = 0; i < 5; i++) {
        spawnTraffic();
        trafficCars[trafficCars.length - 1].mesh.position.z = -40 - i * 20;
      }
    }

    // Spawn collectibles and power-ups
    let collectibleTimer = 0;
    let powerUpTimer = 0;

    function spawnCollectibles() {
      const lane = Math.floor(Math.random() * 3);
      const laneX = (lane - 1) * (roadWidth / 3);
      const position = new THREE.Vector3(laneX, 0, -60 - Math.random() * 20);
      const type = Math.random() > 0.8 ? 'star' : 'coin';
      const mesh = createCollectible(type, position);
      scene.add(mesh);
      collectibles.push({ type, mesh, position, rotation: 0 });
    }

    function spawnPowerUp() {
      const lane = Math.floor(Math.random() * 3);
      const laneX = (lane - 1) * (roadWidth / 3);
      const position = new THREE.Vector3(laneX, 0, -80 - Math.random() * 20);
      const types: PowerUp['type'][] = ['speed', 'shield', 'magnet', 'slowmo'];
      const type = types[Math.floor(Math.random() * types.length)];
      const group = createPowerUp(type, position);
      scene.add(group);
      powerUps.push({ type, mesh: group, position });
    }

    // Initial collectibles
    for (let i = 0; i < 10; i++) {
      spawnCollectibles();
    }

    // Animation loop
    let lastTime = performance.now();

    function animate() {
      if (isGameOver) return;

      const currentTime = performance.now();
      const delta = (currentTime - lastTime) / 1000; // Convert to seconds
      lastTime = currentTime;
      
      requestAnimationFrame(animate);

      // Update timers
      if (gameMode === 'timetrial' || gameMode === 'parking') {
        timeRemaining -= delta;
        if (timeRemaining <= 0 && !gameOverRef.current) {
          isGameOver = true;
          gameOverRef.current = true;
          if (gameMode === 'timetrial' && checkpointsPassed >= 10) {
            setGameWon(true);
            setMessage('Time Trial Complete!');
          } else if (gameMode === 'parking') {
            // Check parking accuracy
            const distToSpot = Math.abs(carGroup.position.z - (-20));
            if (distToSpot < 2) {
              setGameWon(true);
              setMessage('Perfect Parking!');
            } else {
              setGameOver(true);
              setMessage('Parking Failed!');
            }
          } else {
            setGameOver(true);
            setMessage('Time\'s Up!');
          }
          onGameCompleteRef.current?.(score);
          return;
        }
      }

      // Check active power-ups
      const currentTimeMs = Date.now();
      activePowerUps = activePowerUps.filter((p) => p.endTime > currentTimeMs);

      const hasSpeedBoost = activePowerUps.some((p) => p.type === 'speed');
      const hasShield = activePowerUps.some((p) => p.type === 'shield');
      const hasMagnet = activePowerUps.some((p) => p.type === 'magnet');
      const hasSlowMo = activePowerUps.some((p) => p.type === 'slowmo');

      // Player acceleration/deceleration
      const maxSpeed = vehicle.speed * (hasSpeedBoost ? 1.5 : 1);
      
      // Auto-accelerate forward
      playerSpeed = Math.min(playerSpeed + 0.015, maxSpeed);
      
      // Allow slowing down with brake
      if (keys['s'] || keys['arrowdown']) {
        playerSpeed = Math.max(playerSpeed - 0.05, maxSpeed * 0.3);
      }

      // Smooth lane transition
      const laneTransitionSpeed = vehicle.handling;
      if (Math.abs(carGroup.position.x - targetLaneX) > 0.01) {
        const diff = targetLaneX - carGroup.position.x;
        carGroup.position.x += diff * laneTransitionSpeed;
      }

      // Car tilt
      const tiltAmount = (targetLaneX - carGroup.position.x) * 0.3;
      carGroup.rotation.z = tiltAmount;

      // Move lane markings
      laneMarkings.forEach((marking) => {
        marking.position.z += playerSpeed;
        if (marking.position.z > 30) {
          marking.position.z = -100;
        }
      });

      // Update traffic
      if (gameMode !== 'parking') {
        spawnTimer += delta;
        if (spawnTimer > spawnInterval) {
          spawnTraffic();
          spawnTimer = 0;
        }

        const trafficSpeed = hasSlowMo ? 0.3 : 1;
        for (let i = trafficCars.length - 1; i >= 0; i--) {
          const car = trafficCars[i];
          car.mesh.position.z += playerSpeed + car.speed * trafficSpeed;

          if (car.mesh.position.z > 50) {
            scene.remove(car.mesh);
            trafficCars.splice(i, 1);
            score += 10;
            continue;
          }

          // Collision detection
          const carDist = Math.abs(car.mesh.position.z - carGroup.position.z);
          const laneDist = Math.abs(car.mesh.position.x - carGroup.position.x);

          if (carDist < 4 && laneDist < 1.5 && !hasShield) {
            collisions++;
            playerSpeed *= 0.5;
            
            scene.remove(car.mesh);
            trafficCars.splice(i, 1);

            if (collisions >= 5 && !gameOverRef.current) {
              isGameOver = true;
              gameOverRef.current = true;
              setGameOver(true);
              setMessage('Too Many Collisions!');
              onGameCompleteRef.current?.(score);
            }
          }
        }
      }

      // Update collectibles
      collectibleTimer += delta;
      if (collectibleTimer > 1.5) {
        spawnCollectibles();
        collectibleTimer = 0;
      }

      for (let i = collectibles.length - 1; i >= 0; i--) {
        const item = collectibles[i];
        item.mesh.position.z += playerSpeed;
        item.rotation += delta * 3;
        item.mesh.rotation.y = item.rotation;

        // Magnet effect
        if (hasMagnet) {
          const distX = carGroup.position.x - item.mesh.position.x;
          const distZ = carGroup.position.z - item.mesh.position.z;
          const dist = Math.sqrt(distX * distX + distZ * distZ);
          
          if (dist < 15) {
            item.mesh.position.x += distX * 0.1;
            item.mesh.position.z += distZ * 0.1;
          }
        }

        if (item.mesh.position.z > 30) {
          scene.remove(item.mesh);
          collectibles.splice(i, 1);
          continue;
        }

        // Collection detection
        const distX = Math.abs(item.mesh.position.x - carGroup.position.x);
        const distZ = Math.abs(item.mesh.position.z - carGroup.position.z);

        if (distX < 1.5 && distZ < 2.5) {
          if (item.type === 'coin') {
            coins += 1;
            score += 5;
          } else {
            coins += 5;
            score += 25;
          }
          
          scene.remove(item.mesh);
          collectibles.splice(i, 1);

          // Mission progress
          if (gameMode === 'mission' && currentMission === 'Collect 20 coins') {
            missionProgress = coins;
            if (coins >= 20 && !gameOverRef.current) {
              isGameOver = true;
              gameOverRef.current = true;
              setGameWon(true);
              setMessage('Mission Complete!');
              onGameCompleteRef.current?.(score);
            }
          }
        }
      }

      // Update power-ups
      powerUpTimer += delta;
      if (powerUpTimer > 8) {
        spawnPowerUp();
        powerUpTimer = 0;
      }

      for (let i = powerUps.length - 1; i >= 0; i--) {
        const item = powerUps[i];
        item.mesh.position.z += playerSpeed;
        item.mesh.rotation.y += delta * 2;

        if (item.mesh.position.z > 30) {
          scene.remove(item.mesh);
          powerUps.splice(i, 1);
          continue;
        }

        const distX = Math.abs(item.mesh.position.x - carGroup.position.x);
        const distZ = Math.abs(item.mesh.position.z - carGroup.position.z);

        if (distX < 1.5 && distZ < 2.5) {
          activePowerUps.push({
            type: item.type,
            endTime: Date.now() + 5000,
          });
          
          scene.remove(item.mesh);
          powerUps.splice(i, 1);
        }
      }

      // Checkpoints
      if (gameMode === 'timetrial') {
        checkpoints.forEach((checkpoint, idx) => {
          checkpoint.position.z += playerSpeed;
          
          if (Math.abs(checkpoint.position.z - carGroup.position.z) < 2 && checkpoint.visible) {
            checkpoint.visible = false;
            checkpointsPassed++;
            score += 50;
            timeRemaining += 10; // Add bonus time
          }

          if (checkpoint.position.z > 30) {
            checkpoint.position.z = -30 - checkpoints.length * 40;
            checkpoint.visible = true;
          }
        });
      }

      // Update distance
      distance += Math.abs(playerSpeed);

      // Update stats
      const stats: GameStats = {
        score: Math.floor(score + distance / 10),
        speed: Math.abs(playerSpeed * 60),
        distance: Math.floor(distance),
        collisions,
        coins,
      };

      if (gameMode === 'timetrial') {
        stats.checkpoints = checkpointsPassed;
        stats.timeRemaining = Math.max(0, timeRemaining);
      } else if (gameMode === 'parking') {
        stats.timeRemaining = Math.max(0, timeRemaining);
        const distToSpot = Math.abs(carGroup.position.z - (-20));
        stats.parkingAccuracy = Math.max(0, 100 - distToSpot * 10);
      } else if (gameMode === 'mission') {
        stats.mission = `${currentMission}: ${missionProgress}/20`;
      }

      onStatsUpdateRef.current(stats);

      // Camera follow
      if (gameMode !== 'parking') {
        camera.position.z = carGroup.position.z + 13;
        camera.lookAt(carGroup.position.x, 0, carGroup.position.z - 5);
      }

      renderer.render(scene, camera);
    }

    animate();

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [gameMode, vehicle, vehicleColor]);

  return (
    <>
      <div ref={mountRef} className="w-full h-full" />
      
      {/* YouTube Background Music */}
      {!gameOver && !gameWon && <YouTubeAudio videoId="rj28crn6Y5w" autoplay={true} />}
      
      {(gameOver || gameWon) && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 text-center max-w-md">
            <h2 className={`text-5xl font-bold mb-4 ${gameWon ? 'text-green-600' : 'text-red-600'}`}>
              {gameWon ? '🎉 Success!' : '💥 Game Over!'}
            </h2>
            <p className="text-2xl mb-6">{message}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </>
  );
}