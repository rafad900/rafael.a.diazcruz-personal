import React from 'react';
import { Alert, Box, Button, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import * as THREE from 'three';
import { collidesWithObstacles, createSeededRandom, nextIntersection, roadCoordinate, trafficLightIsGreen, wrapCoordinate } from './cityMath';

const WORLD_LIMIT = 147;
const BLOCK_SIZE = 42;
const ROAD_WIDTH = 12;
const GRID_RADIUS = 3;
const MAX_SPEED = 32;
const COLORS = ['#e4572e', '#4c6fff', '#f2b134', '#8f5bd6', '#ece6d6', '#16816d'];

function disposeObject(object) {
  object.traverse((child) => {
    child.geometry?.dispose();
    if (Array.isArray(child.material)) child.material.forEach((material) => material.dispose());
    else child.material?.dispose();
  });
}

function box(width, height, depth, color, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), new THREE.MeshStandardMaterial({ color, roughness: 0.82 }));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeCar(color) {
  const car = new THREE.Group();
  car.add(box(2.1, 0.65, 4.1, color, 0, 0.72, 0));
  car.add(box(1.75, 0.6, 1.9, '#a9d4df', 0, 1.32, -0.15));
  const wheels = new THREE.Group();
  [-0.92, 0.92].forEach((x) => [-1.25, 1.25].forEach((z) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12), new THREE.MeshStandardMaterial({ color: '#171717' }));
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.48, z);
    wheels.add(wheel);
  }));
  car.add(wheels);
  return car;
}

function addWindowGrid(scene, x, z, width, depth, height, rng) {
  const floors = Math.max(2, Math.floor(height / 3));
  const cols = Math.max(2, Math.floor(width / 3));
  const windowMaterial = new THREE.MeshBasicMaterial({ color: rng() > 0.55 ? '#ffd98b' : '#9fd9e8' });
  const geometry = new THREE.BoxGeometry(0.75, 0.75, 0.08);
  for (let floor = 1; floor < floors; floor += 1) {
    for (let column = 0; column < cols; column += 1) {
      if (rng() < 0.28) continue;
      const windowMesh = new THREE.Mesh(geometry, windowMaterial);
      windowMesh.position.set(x - width / 2 + (column + 0.8) * (width / (cols + 0.4)), 1.5 + floor * 2.8, z + depth / 2 + 0.05);
      scene.add(windowMesh);
    }
  }
}

function addObstacle(obstacles, x, z, width, depth, padding = 0) {
  obstacles.push({ minX: x - width / 2 - padding, maxX: x + width / 2 + padding, minZ: z - depth / 2 - padding, maxZ: z + depth / 2 + padding });
}

function addBuilding(city, obstacles, x, z, width, depth, height, type, rng) {
  const palettes = ['#6d8490', '#a66d58', '#d3c3a5', '#526a78', '#967b9f'];
  const color = palettes[type % palettes.length];
  const baseHeight = type === 1 ? height * 0.62 : type === 2 ? Math.min(height, 7) : height;
  city.add(box(width, baseHeight, depth, color, x, baseHeight / 2 + 0.31, z));
  addWindowGrid(city, x, z, width, depth, baseHeight, rng);

  if (type === 1) {
    const upperWidth = width * 0.72;
    const upperDepth = depth * 0.72;
    city.add(box(upperWidth, height - baseHeight, upperDepth, '#7a8c94', x, baseHeight + (height - baseHeight) / 2 + 0.31, z));
    addWindowGrid(city, x, z, upperWidth, upperDepth, height - baseHeight, rng);
  } else if (type === 2) {
    city.add(box(width * 0.72, 0.7, depth * 0.18, '#b93732', x, 3.2, z + depth / 2 + 0.12));
    city.add(box(width * 0.38, 1.7, 1.1, '#e0d1b2', x - width * 0.22, 1.2, z + depth / 2 + 0.56));
  } else if (type === 3) {
    city.add(box(width + 0.5, 0.45, depth + 0.5, '#d7d5cf', x, 0.85, z));
    city.add(box(width * 0.4, 1.5, depth * 0.34, '#4f5c63', x, height + 1.05, z));
  } else if (type === 4) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(width * 0.24, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c6aa67', metalness: 0.18, roughness: 0.65 }));
    dome.position.set(x, height + 0.3, z);
    dome.castShadow = true;
    city.add(dome);
  }

  if ((type === 0 || type === 3) && rng() > 0.55) {
    city.add(box(0.18, 5, 0.18, '#5d6264', x, height + 2.8, z));
  }
  if (rng() > 0.5) {
    city.add(box(2.2, 1.2, 2.2, '#7d8586', x - width * 0.18, height + 0.9, z));
  }
  addObstacle(obstacles, x, z, width, depth, 0.9);
}

function makeLamp(x, z) {
  const lamp = new THREE.Group();
  lamp.add(box(0.16, 4.6, 0.16, '#31383a', 0, 2.3, 0));
  lamp.add(box(1.2, 0.12, 0.12, '#31383a', 0.55, 4.5, 0));
  lamp.add(box(0.42, 0.22, 0.42, '#ffe7a2', 1.05, 4.35, 0));
  lamp.position.set(x, 0.32, z);
  return lamp;
}

function makeBench(x, z, rotation = 0) {
  const bench = new THREE.Group();
  bench.add(box(2.8, 0.22, 0.72, '#8e5e3d', 0, 0.85, 0));
  bench.add(box(2.8, 1, 0.15, '#8e5e3d', 0, 1.35, -0.34));
  bench.add(box(0.12, 0.8, 0.12, '#31383a', -1.1, 0.4, 0));
  bench.add(box(0.12, 0.8, 0.12, '#31383a', 1.1, 0.4, 0));
  bench.position.set(x, 0.32, z);
  bench.rotation.y = rotation;
  return bench;
}

function makeBusStop(x, z, rotation = 0) {
  const stop = new THREE.Group();
  stop.add(box(4.5, 0.18, 1.8, '#39464b', 0, 3.1, 0));
  stop.add(box(0.14, 3, 0.14, '#31383a', -2, 1.5, 0));
  stop.add(box(0.14, 3, 0.14, '#31383a', 2, 1.5, 0));
  const glass = box(3.8, 2.5, 0.08, '#9ac8d1', 0, 1.55, -0.75);
  glass.material.transparent = true;
  glass.material.opacity = 0.58;
  stop.add(glass);
  stop.position.set(x, 0.32, z);
  stop.rotation.y = rotation;
  return stop;
}

function makeHydrant(x, z) {
  const hydrant = new THREE.Group();
  hydrant.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 1.1, 10), new THREE.MeshStandardMaterial({ color: '#cf3e2b', roughness: 0.7 })));
  hydrant.children[0].position.y = 0.65;
  hydrant.add(box(0.9, 0.22, 0.22, '#cf3e2b', 0, 0.82, 0));
  hydrant.position.set(x, 0.32, z);
  return hydrant;
}

function makeBillboard(x, z, rotation, color) {
  const billboard = new THREE.Group();
  billboard.add(box(0.2, 5.4, 0.2, '#343a3c', -2.3, 2.7, 0));
  billboard.add(box(0.2, 5.4, 0.2, '#343a3c', 2.3, 2.7, 0));
  billboard.add(box(5.2, 2.6, 0.18, color, 0, 4.4, 0));
  billboard.add(box(3.5, 0.18, 0.2, '#f3e7c8', 0, 4.6, 0.11));
  billboard.add(box(2.1, 0.18, 0.2, '#f3e7c8', -0.7, 4.05, 0.11));
  billboard.position.set(x, 0.32, z);
  billboard.rotation.y = rotation;
  return billboard;
}

function makeTrafficLight(x, z, rotation = 0) {
  const group = new THREE.Group();
  group.add(box(0.18, 5.2, 0.18, '#343a3c', 0, 2.6, 0));
  group.add(box(0.9, 1.9, 0.55, '#202629', 0, 4.6, 0));
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#551915' }));
  const green = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#173b22' }));
  red.position.set(0, 4.95, 0.3);
  green.position.set(0, 4.25, 0.3);
  group.add(red, green);
  group.position.set(x, 0.31, z);
  group.rotation.y = rotation;
  return { group, red: red.material, green: green.material };
}

function makeStopSign(x, z, rotation = 0) {
  const group = new THREE.Group();
  group.add(box(0.14, 3.2, 0.14, '#555b5d', 0, 1.6, 0));
  const sign = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.1, 8), new THREE.MeshStandardMaterial({ color: '#c62d2d' }));
  sign.rotation.x = Math.PI / 2;
  sign.position.y = 3;
  group.add(sign);
  group.position.set(x, 0.31, z);
  group.rotation.y = rotation;
  return group;
}

function addIntersectionControls(city, obstacles, signals) {
  for (let xIndex = -3; xIndex <= 3; xIndex += 1) {
    for (let zIndex = -3; zIndex <= 3; zIndex += 1) {
      const x = xIndex * BLOCK_SIZE;
      const z = zIndex * BLOCK_SIZE;
      const signalized = (xIndex + zIndex) % 2 === 0;
      if (signalized) {
        const vertical = makeTrafficLight(x + 6.7, z - 6.7, 0);
        const horizontal = makeTrafficLight(x - 6.7, z + 6.7, Math.PI / 2);
        city.add(vertical.group, horizontal.group);
        signals.push({ x, z, vertical, horizontal });
        addObstacle(obstacles, x + 6.7, z - 6.7, 0.5, 0.5, 0.2);
        addObstacle(obstacles, x - 6.7, z + 6.7, 0.5, 0.5, 0.2);
      } else {
        city.add(makeStopSign(x + 7.2, z + 7.2, Math.PI), makeStopSign(x - 7.2, z - 7.2, 0));
        addObstacle(obstacles, x + 7.2, z + 7.2, 0.45, 0.45, 0.2);
        addObstacle(obstacles, x - 7.2, z - 7.2, 0.45, 0.45, 0.2);
      }
      for (let stripe = -4; stripe <= 4; stripe += 1) {
        city.add(box(0.7, 0.025, 4.2, '#e7e4d8', x + stripe * 1.25, 0.055, z + 7));
        city.add(box(4.2, 0.025, 0.7, '#e7e4d8', x + 7, 0.055, z + stripe * 1.25));
      }
    }
  }
}

function addParkingLot(city, obstacles, centerX, centerZ, rng) {
  city.add(box(25, 0.12, 25, '#3b4247', centerX, 0.2, centerZ));
  for (let row = -1; row <= 1; row += 1) {
    for (let space = -3; space <= 3; space += 1) {
      const x = centerX + space * 3.3;
      const z = centerZ + row * 7;
      city.add(box(0.1, 0.025, 5.2, '#eee7c8', x, 0.29, z));
      if (rng() > 0.58) {
        const parked = makeCar(COLORS[Math.floor(rng() * COLORS.length)]);
        parked.position.set(x + 1.6, 0.32, z);
        parked.rotation.y = 0;
        city.add(parked);
        addObstacle(obstacles, x + 1.6, z, 2.2, 4.2, 0.2);
      }
    }
  }
  const sign = makeBillboard(centerX - 8, centerZ - 10, 0, '#287a7a');
  sign.scale.setScalar(0.48);
  city.add(sign);
}

function addStreetFurniture(city, obstacles, centerX, centerZ, rng) {
  const edgeX = centerX + (rng() > 0.5 ? 15 : -15);
  const edgeZ = centerZ + (rng() - 0.5) * 18;
  city.add(makeLamp(edgeX, edgeZ));
  addObstacle(obstacles, edgeX, edgeZ, 0.7, 0.7, 0.2);
  if (rng() > 0.45) {
    const benchX = centerX + (rng() - 0.5) * 17;
    const benchZ = centerZ + (rng() > 0.5 ? 12 : -12);
    city.add(makeBench(benchX, benchZ, rng() > 0.5 ? 0 : Math.PI / 2));
    addObstacle(obstacles, benchX, benchZ, 2.9, 1.1, 0.2);
  }
  if (rng() > 0.52) {
    const stopX = centerX + 13;
    const stopZ = centerZ - 2;
    city.add(makeBusStop(stopX, stopZ, Math.PI / 2));
    addObstacle(obstacles, stopX, stopZ, 1.8, 4.5, 0.3);
  }
  if (rng() > 0.62) {
    const hydrantX = centerX - 14;
    const hydrantZ = centerZ + 8;
    city.add(makeHydrant(hydrantX, hydrantZ));
    addObstacle(obstacles, hydrantX, hydrantZ, 1, 1, 0.1);
  }
  if (rng() > 0.78) {
    const billboardX = centerX - 8;
    const billboardZ = centerZ - 11;
    city.add(makeBillboard(billboardX, billboardZ, 0, rng() > 0.5 ? '#b64f3d' : '#326b88'));
    addObstacle(obstacles, billboardX, billboardZ, 5.4, 0.7, 0.25);
  }
}

function buildCity(scene, seed) {
  const city = new THREE.Group();
  const obstacles = [];
  const signals = [];
  scene.add(city);
  const rng = createSeededRandom(seed);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_LIMIT * 2 + 40, WORLD_LIMIT * 2 + 40), new THREE.MeshStandardMaterial({ color: '#6f9870', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  city.add(ground);
  for (let hillIndex = 0; hillIndex < 18; hillIndex += 1) {
    const angle = (hillIndex / 18) * Math.PI * 2;
    const radius = WORLD_LIMIT + 35 + rng() * 28;
    const height = 16 + rng() * 22;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(18 + rng() * 22, height, 7), new THREE.MeshStandardMaterial({ color: hillIndex % 2 ? '#668c67' : '#77956c', roughness: 1 }));
    hill.position.set(Math.cos(angle) * radius, height / 2 - 1, Math.sin(angle) * radius);
    hill.rotation.y = rng() * Math.PI;
    hill.receiveShadow = true;
    city.add(hill);
  }

  const roadMaterial = new THREE.MeshStandardMaterial({ color: '#252c32', roughness: 1 });
  const lineMaterial = new THREE.MeshBasicMaterial({ color: '#f5c85b' });
  for (let index = -GRID_RADIUS; index <= GRID_RADIUS; index += 1) {
    const coordinate = roadCoordinate(index, BLOCK_SIZE);
    const vertical = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, WORLD_LIMIT * 2 + BLOCK_SIZE), roadMaterial);
    vertical.rotation.x = -Math.PI / 2;
    vertical.position.set(coordinate, 0.02, 0);
    vertical.receiveShadow = true;
    city.add(vertical);
    const horizontal = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_LIMIT * 2 + BLOCK_SIZE, ROAD_WIDTH), roadMaterial);
    horizontal.rotation.x = -Math.PI / 2;
    horizontal.position.set(0, 0.021, coordinate);
    horizontal.receiveShadow = true;
    city.add(horizontal);
    for (let mark = -GRID_RADIUS * 2; mark <= GRID_RADIUS * 2; mark += 1) {
      const lineV = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 5), lineMaterial);
      lineV.rotation.x = -Math.PI / 2;
      lineV.position.set(coordinate, 0.04, mark * 21);
      city.add(lineV);
      const lineH = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.18), lineMaterial);
      lineH.rotation.x = -Math.PI / 2;
      lineH.position.set(mark * 21, 0.041, coordinate);
      city.add(lineH);
    }
  }
  addIntersectionControls(city, obstacles, signals);

  for (let gridX = -GRID_RADIUS; gridX < GRID_RADIUS; gridX += 1) {
    for (let gridZ = -GRID_RADIUS; gridZ < GRID_RADIUS; gridZ += 1) {
      const centerX = (gridX + 0.5) * BLOCK_SIZE;
      const centerZ = (gridZ + 0.5) * BLOCK_SIZE;
      const park = rng() < 0.17;
      const parkingLot = !park && rng() < 0.13;
      city.add(box(26, 0.28, 26, parkingLot ? '#3b4247' : park ? '#74a96f' : '#b9b5aa', centerX, 0.14, centerZ));
      if (parkingLot) {
        addParkingLot(city, obstacles, centerX, centerZ, rng);
      } else if (park) {
        city.add(box(2.2, 0.3, 18, '#ded0a4', centerX, 0.42, centerZ));
        addParkFeatures(city, obstacles, centerX, centerZ, rng);
        for (let tree = 0; tree < 8; tree += 1) {
          const x = centerX + (rng() - 0.5) * 20;
          const z = centerZ + (rng() - 0.5) * 20;
          if (Math.abs(x - centerX) < 2) continue;
          city.add(makeTree(x, z, 0.8 + rng() * 0.55));
          addObstacle(obstacles, x, z, 0.75, 0.75, 0.15);
        }
      } else {
        const layout = Math.floor(rng() * 3);
        const positions = layout === 0
          ? [[-6, 0, 9, 18], [6, 0, 8, 18]]
          : layout === 1
            ? [[-5.5, -5.5, 8, 8], [5.5, -5.5, 8, 8], [-5.5, 5.5, 8, 8], [5.5, 5.5, 8, 8]]
            : [[0, 0, 17, 12], [0, 10, 7, 5]];
        positions.forEach(([xOffset, zOffset, width, depth]) => {
          const type = Math.floor(rng() * 5);
          const height = type === 2 ? 5 + rng() * 4 : 9 + Math.pow(rng(), 0.5) * 27;
          addBuilding(city, obstacles, centerX + xOffset, centerZ + zOffset, width, depth, height, type, rng);
        });
      }
      addStreetFurniture(city, obstacles, centerX, centerZ, rng);
      if (rng() > 0.3) {
        const edge = rng() > 0.5 ? 1 : -1;
        const x = centerX + edge * 14.5;
        const z = centerZ + (rng() - 0.5) * 20;
        city.add(makeTree(x, z, 0.8 + rng() * 0.3));
        addObstacle(obstacles, x, z, 0.75, 0.75, 0.15);
      }
    }
  }
  return { city, obstacles, signals };
}

function makeTree(x, z, scale = 1) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * scale, 0.42 * scale, 2.2 * scale, 7), new THREE.MeshStandardMaterial({ color: '#765038' }));
  trunk.position.y = 1.3 * scale;
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.65 * scale, 1), new THREE.MeshStandardMaterial({ color: '#2f7653', roughness: 0.95 }));
  crown.position.y = 3.2 * scale;
  crown.castShadow = true;
  tree.add(trunk, crown);
  tree.position.set(x, 0.3, z);
  return tree;
}

function addParkFeatures(city, obstacles, centerX, centerZ, rng) {
  const playgroundX = centerX - 6;
  const playgroundZ = centerZ + 4;
  const playground = new THREE.Group();
  playground.add(box(6.2, 0.18, 4.8, '#d8b67b', 0, 0.12, 0));
  playground.add(box(0.18, 3, 0.18, '#d94b38', -2.1, 1.5, 0));
  playground.add(box(0.18, 3, 0.18, '#d94b38', 2.1, 1.5, 0));
  playground.add(box(4.4, 0.18, 0.18, '#d94b38', 0, 3, 0));
  const slide = box(1.1, 0.2, 3.4, '#3f83bd', 2.35, 1.8, 1.25);
  slide.rotation.x = -0.55;
  playground.add(slide);
  [-1.05, 1.05].forEach((x) => playground.add(box(0.08, 2.5, 0.08, '#444c50', x, 2.2, 0.9)));
  playground.add(box(2.2, 0.16, 0.42, '#f0b52e', 0, 1.45, 0.9));
  playground.position.set(playgroundX, 0.34, playgroundZ);
  city.add(playground);
  addObstacle(obstacles, playgroundX, playgroundZ, 6.4, 4.9, 0.15);

  const fountainX = centerX + 6;
  const fountainZ = centerZ - 5;
  const fountain = new THREE.Group();
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, 0.75, 20), new THREE.MeshStandardMaterial({ color: '#b9c1c0', roughness: 0.72 }));
  basin.position.y = 0.48;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.08, 20), new THREE.MeshBasicMaterial({ color: '#55b9cf', transparent: true, opacity: 0.85 }));
  water.position.y = 0.9;
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 2.1, 12), new THREE.MeshStandardMaterial({ color: '#b9c1c0' }));
  column.position.y = 1.4;
  const spray = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.4, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#a8e6ee', transparent: true, opacity: 0.38, side: THREE.DoubleSide }));
  spray.position.y = 3;
  fountain.add(basin, water, column, spray);
  fountain.position.set(fountainX, 0.34, fountainZ);
  city.add(fountain);
  addObstacle(obstacles, fountainX, fountainZ, 4.7, 4.7, 0.2);
}

function makePerson(color, x, z) {
  const person = new THREE.Group();
  person.add(box(0.42, 1.1, 0.35, color, 0, 1.05, 0));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshStandardMaterial({ color: '#d8ad84' }));
  head.position.y = 1.85;
  person.add(head);
  person.position.set(x, 0.3, z);
  return person;
}

function addRailway(city) {
  const trackZ = -137;
  for (let x = -WORLD_LIMIT - 20; x <= WORLD_LIMIT + 20; x += 2.8) city.add(box(0.22, 0.18, 2.9, '#75563b', x, 0.24, trackZ));
  city.add(box(WORLD_LIMIT * 2 + 55, 0.16, 0.16, '#62676a', 0, 0.42, trackZ - 1.15));
  city.add(box(WORLD_LIMIT * 2 + 55, 0.16, 0.16, '#62676a', 0, 0.42, trackZ + 1.15));

  const train = new THREE.Group();
  for (let coach = 0; coach < 5; coach += 1) {
    const offset = -coach * 9;
    train.add(box(coach === 0 ? 8 : 8.2, 3.3, 3.2, coach === 0 ? '#c84232' : '#3d6f88', offset, 2.15, 0));
    for (let windowIndex = -2; windowIndex <= 2; windowIndex += 1) train.add(box(0.85, 0.8, 0.1, '#c7e1e6', offset + windowIndex * 1.25, 2.6, 1.65));
  }
  train.position.set(-240, 0.3, trackZ);
  city.add(train);

  const gates = [];
  for (let road = -3; road <= 3; road += 1) {
    const x = road * BLOCK_SIZE;
    const post = box(0.35, 2.4, 0.35, '#3a3f41', x - 5, 1.2, trackZ + 5);
    const pivot = new THREE.Group();
    const arm = box(6, 0.24, 0.24, '#f3eee2', 3, 0, 0);
    pivot.add(arm);
    pivot.position.set(x - 5, 2.3, trackZ + 5);
    pivot.rotation.z = Math.PI / 2;
    city.add(post, pivot);
    gates.push(pivot);
  }
  return { train, gates, trackZ };
}

function CityScene({ seed, paused, resetToken, onTelemetry }) {
  const hostRef = React.useRef(null);
  const controlsRef = React.useRef({ forward: false, back: false, left: false, right: false, brake: false });
  const pausedRef = React.useRef(paused);
  const onTelemetryRef = React.useRef(onTelemetry);
  pausedRef.current = paused;
  onTelemetryRef.current = onTelemetry;

  React.useEffect(() => {
    const press = (event) => {
      const key = event.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
      if (key === 'arrowup' || key === 'w') controlsRef.current.forward = true;
      if (key === 'arrowdown' || key === 's') controlsRef.current.back = true;
      if (key === 'arrowleft' || key === 'a') controlsRef.current.left = true;
      if (key === 'arrowright' || key === 'd') controlsRef.current.right = true;
      if (key === ' ') controlsRef.current.brake = true;
    };
    const release = (event) => {
      const key = event.key.toLowerCase();
      if (key === 'arrowup' || key === 'w') controlsRef.current.forward = false;
      if (key === 'arrowdown' || key === 's') controlsRef.current.back = false;
      if (key === 'arrowleft' || key === 'a') controlsRef.current.left = false;
      if (key === 'arrowright' || key === 'd') controlsRef.current.right = false;
      if (key === ' ') controlsRef.current.brake = false;
    };
    window.addEventListener('keydown', press, { passive: false });
    window.addEventListener('keyup', release);
    return () => { window.removeEventListener('keydown', press); window.removeEventListener('keyup', release); };
  }, []);

  React.useEffect(() => {
    const host = hostRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (error) {
      host.dataset.unavailable = 'true';
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0xa8d5e5);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xa8d5e5, 95, 215);
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 320);
    scene.add(new THREE.HemisphereLight(0xe8f7ff, 0x52683f, 2.3));
    const sun = new THREE.DirectionalLight(0xfff0cf, 3.2);
    sun.position.set(-65, 90, -45);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -95;
    sun.shadow.camera.right = 95;
    sun.shadow.camera.top = 95;
    sun.shadow.camera.bottom = -95;
    scene.add(sun);
    const { city, obstacles, signals } = buildCity(scene, seed);
    const railway = addRailway(city);
    const environmentRandom = createSeededRandom(seed + 404);
    const pedestrians = [];
    for (let index = 0; index < 18; index += 1) {
      const vertical = index % 2 === 0;
      const direction = index % 4 < 2 ? 1 : -1;
      const road = (index % 7 - 3) * BLOCK_SIZE;
      const person = makePerson(COLORS[index % COLORS.length], vertical ? road + direction * 8 : (environmentRandom() * 2 - 1) * WORLD_LIMIT, vertical ? (environmentRandom() * 2 - 1) * WORLD_LIMIT : road - direction * 8);
      city.add(person);
      pedestrians.push({ person, vertical, direction, speed: 0.8 + environmentRandom() * 0.7 });
    }
    const clouds = [];
    for (let index = 0; index < 7; index += 1) {
      const cloud = new THREE.Group();
      for (let puff = 0; puff < 4; puff += 1) cloud.add(new THREE.Mesh(new THREE.SphereGeometry(5 + environmentRandom() * 2, 12, 8), new THREE.MeshBasicMaterial({ color: '#f4f8f6', transparent: true, opacity: 0.7 })));
      cloud.children.forEach((puff, puffIndex) => puff.position.set(puffIndex * 4.5, Math.sin(puffIndex) * 1.2, 0));
      cloud.position.set(-120 + index * 45, 54 + environmentRandom() * 16, -95 + environmentRandom() * 160);
      scene.add(cloud);
      clouds.push({ cloud, speed: 0.7 + environmentRandom() * 0.5 });
    }

    const player = makeCar('#ef3d2f');
    player.position.set(2.8, 0, 24);
    scene.add(player);
    let speed = 0;
    let heading = 0;
    let distance = 0;

    const traffic = [];
    const trafficRandom = createSeededRandom(seed + 9001);
    for (let index = 0; index < 18; index += 1) {
      const car = makeCar(COLORS[index % COLORS.length]);
      const vertical = index % 2 === 0;
      const direction = index % 4 < 2 ? 1 : -1;
      const laneIndex = index % 7 - 3;
      if (index === 0) car.position.set(-2.8, 0, 52);
      else if (index === 1) car.position.set(2.8, 0, 2);
      else if (vertical) car.position.set(laneIndex * BLOCK_SIZE + direction * 2.8, 0, (trafficRandom() * 2 - 1) * WORLD_LIMIT);
      else car.position.set((trafficRandom() * 2 - 1) * WORLD_LIMIT, 0, laneIndex * BLOCK_SIZE - direction * 2.8);
      car.rotation.y = vertical ? (direction > 0 ? Math.PI : 0) : (direction > 0 ? Math.PI / 2 : -Math.PI / 2);
      scene.add(car);
      traffic.push({ car, vertical, direction, velocity: 7 + trafficRandom() * 7, stopHold: 0, lastStop: null });
    }

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    let animation;
    let previous = performance.now();
    let telemetryTimer = 0;
    const render = (now) => {
      const delta = Math.min((now - previous) / 1000, 0.05);
      const elapsedSeconds = now / 1000;
      previous = now;
      if (!pausedRef.current) {
        const control = controlsRef.current;
        signals.forEach((signal) => {
          const verticalGreen = trafficLightIsGreen(true, elapsedSeconds);
          const horizontalGreen = trafficLightIsGreen(false, elapsedSeconds);
          signal.vertical.green.color.set(verticalGreen ? '#5cff7d' : '#173b22');
          signal.vertical.red.color.set(verticalGreen ? '#551915' : '#ff5147');
          signal.horizontal.green.color.set(horizontalGreen ? '#5cff7d' : '#173b22');
          signal.horizontal.red.color.set(horizontalGreen ? '#551915' : '#ff5147');
        });
        if (control.forward) speed += 18 * delta;
        if (control.back) speed -= 22 * delta;
        if (!control.forward && !control.back) speed *= Math.pow(0.16, delta);
        if (control.brake) speed *= Math.pow(0.002, delta);
        speed = THREE.MathUtils.clamp(speed, -9, MAX_SPEED);
        const steering = Number(control.left) - Number(control.right);
        heading += steering * (0.72 + Math.min(Math.abs(speed) / 8, 1.2)) * delta * (speed >= 0 ? 1 : -1);

        const nextX = player.position.x + Math.sin(heading) * speed * delta;
        const nextZ = player.position.z + Math.cos(heading) * speed * delta;
        const wrappedX = wrapCoordinate(nextX, WORLD_LIMIT);
        const wrappedZ = wrapCoordinate(nextZ, WORLD_LIMIT);
        if (!collidesWithObstacles(wrappedX, wrappedZ, 1.55, obstacles)) {
          player.position.x = wrappedX;
          player.position.z = wrappedZ;
          distance += Math.abs(speed) * delta;
        } else {
          speed *= -0.18;
        }
        player.rotation.y = heading;

        traffic.forEach((vehicle) => {
          const axisPosition = vehicle.vertical ? vehicle.car.position.z : vehicle.car.position.x;
          const crossingPosition = vehicle.vertical ? vehicle.car.position.x : vehicle.car.position.z;
          const intersection = nextIntersection(axisPosition, vehicle.direction, BLOCK_SIZE);
          const distanceAhead = (intersection - axisPosition) * vehicle.direction;
          const crossingIndex = Math.round(crossingPosition / BLOCK_SIZE);
          const intersectionIndex = Math.round(intersection / BLOCK_SIZE);
          const stopKey = `${crossingIndex}:${intersectionIndex}:${vehicle.vertical}`;
          let canMove = true;
          if (distanceAhead > 0 && distanceAhead < 8.5) {
            if ((crossingIndex + intersectionIndex) % 2 === 0) {
              canMove = trafficLightIsGreen(vehicle.vertical, elapsedSeconds);
            } else if (vehicle.lastStop !== stopKey) {
              vehicle.stopHold += delta;
              canMove = vehicle.stopHold >= 0.85;
              if (canMove) vehicle.lastStop = stopKey;
            }
          } else {
            vehicle.stopHold = 0;
          }
          const trainApproach = railway.trackZ - (vehicle.vertical ? vehicle.car.position.z : railway.trackZ);
          const trainActive = elapsedSeconds % 36 < 11;
          if (vehicle.vertical && trainActive && trainApproach * vehicle.direction > 0 && Math.abs(trainApproach) < 12) canMove = false;
          const movement = canMove ? vehicle.velocity * vehicle.direction * delta : 0;
          if (vehicle.vertical) vehicle.car.position.z += movement;
          else vehicle.car.position.x += movement;
          if (Math.abs(vehicle.car.position.z) > WORLD_LIMIT) vehicle.car.position.z *= -0.99;
          if (Math.abs(vehicle.car.position.x) > WORLD_LIMIT) vehicle.car.position.x *= -0.99;
          const close = player.position.distanceTo(vehicle.car.position) < 2.7;
          if (close) speed *= 0.96;
        });

        const trainPhase = elapsedSeconds % 36;
        const trainActive = trainPhase < 11;
        railway.train.visible = trainActive;
        railway.train.position.x = -220 + (trainPhase / 11) * 440;
        railway.gates.forEach((gate) => { gate.rotation.z = THREE.MathUtils.lerp(gate.rotation.z, trainActive ? 0 : Math.PI / 2, 0.08); });
        if (trainActive && Math.abs(player.position.z - railway.trackZ) < 4 && player.position.distanceTo(railway.train.position) < 18) speed *= 0.85;

        pedestrians.forEach((pedestrian) => {
          if (pedestrian.vertical) pedestrian.person.position.z += pedestrian.direction * pedestrian.speed * delta;
          else pedestrian.person.position.x += pedestrian.direction * pedestrian.speed * delta;
          const coordinate = pedestrian.vertical ? pedestrian.person.position.z : pedestrian.person.position.x;
          if (Math.abs(coordinate) > WORLD_LIMIT - 8) pedestrian.direction *= -1;
        });
        clouds.forEach(({ cloud, speed: cloudSpeed }) => {
          cloud.position.x += cloudSpeed * delta;
          if (cloud.position.x > WORLD_LIMIT + 80) cloud.position.x = -WORLD_LIMIT - 80;
        });

        const cameraTarget = new THREE.Vector3(
          player.position.x + Math.sin(heading) * 8,
          1.8,
          player.position.z + Math.cos(heading) * 8
        );
        const cameraPosition = new THREE.Vector3(
          player.position.x - Math.sin(heading) * 17,
          10.2,
          player.position.z - Math.cos(heading) * 17
        );
        camera.position.lerp(cameraPosition, 1 - Math.pow(0.004, delta));
        camera.lookAt(cameraTarget);
        telemetryTimer += delta;
        if (telemetryTimer > 0.12) {
          telemetryTimer = 0;
          onTelemetryRef.current?.({ speed: Math.abs(speed) * 3.6, distance, district: `${Math.round((player.position.x + WORLD_LIMIT) / BLOCK_SIZE)}-${Math.round((player.position.z + WORLD_LIMIT) / BLOCK_SIZE)}` });
        }
      }
      renderer.render(scene, camera);
      animation = requestAnimationFrame(render);
    };
    animation = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animation);
      observer.disconnect();
      scene.remove(city, player);
      disposeObject(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [seed, resetToken]);

  const setControl = (name, active) => { controlsRef.current[name] = active; };
  const controlProps = (name, label) => ({
    'aria-label': label,
    onPointerDown: (event) => { event.currentTarget.setPointerCapture(event.pointerId); setControl(name, true); },
    onPointerUp: () => setControl(name, false),
    onPointerCancel: () => setControl(name, false),
    onPointerLeave: () => setControl(name, false),
  });

  return (
    <Box ref={hostRef} role="img" aria-label="Procedurally generated 3D city driving simulator" sx={{ position: 'relative', height: { xs: 480, sm: 600, md: 650 }, bgcolor: '#a8d5e5', overflow: 'hidden', '& canvas': { display: 'block', width: '100%', height: '100%', touchAction: 'none' } }}>
      <Box sx={{ position: 'absolute', left: 16, right: 16, bottom: 16, display: { xs: 'grid', md: 'none' }, gridTemplateColumns: 'repeat(3, 48px)', justifyContent: 'space-between', pointerEvents: 'none' }}>
        <IconButton {...controlProps('left', 'Steer left')} sx={{ gridColumn: 1, gridRow: 2, pointerEvents: 'auto', bgcolor: 'rgba(17,24,39,.7)', color: 'white' }}><ArrowBackIcon /></IconButton>
        <IconButton {...controlProps('forward', 'Accelerate')} sx={{ gridColumn: 2, gridRow: 1, pointerEvents: 'auto', bgcolor: 'rgba(17,24,39,.7)', color: 'white' }}><ArrowUpwardIcon /></IconButton>
        <IconButton {...controlProps('back', 'Reverse')} sx={{ gridColumn: 2, gridRow: 2, pointerEvents: 'auto', bgcolor: 'rgba(17,24,39,.7)', color: 'white' }}><ArrowDownwardIcon /></IconButton>
        <IconButton {...controlProps('right', 'Steer right')} sx={{ gridColumn: 3, gridRow: 2, pointerEvents: 'auto', bgcolor: 'rgba(17,24,39,.7)', color: 'white' }}><ArrowForwardIcon /></IconButton>
      </Box>
    </Box>
  );
}

export default function CityDrive() {
  const [seed, setSeed] = React.useState(() => Math.floor(Math.random() * 1000000));
  const [paused, setPaused] = React.useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [resetToken, setResetToken] = React.useState(0);
  const [telemetry, setTelemetry] = React.useState({ speed: 0, distance: 0, district: '3-3' });

  const reset = () => {
    setResetToken((value) => value + 1);
    setTelemetry({ speed: 0, distance: 0, district: '3-3' });
  };
  const regenerate = () => {
    setSeed(Math.floor(Math.random() * 1000000));
    setResetToken(0);
    setTelemetry({ speed: 0, distance: 0, district: '3-3' });
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box component="header" sx={{ mb: 3 }}>
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>Interactive lab / 04</Typography>
        <Typography component="h1" variant="h3" sx={{ mt: 0.5, mb: 1 }}>City Drive</Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 720, lineHeight: 1.7 }}>A small procedural city generated entirely in your browser. Cruise the grid, explore new districts, and share the road with autonomous traffic.</Typography>
      </Box>

      <Box sx={{ position: 'relative' }}>
        <CityScene seed={seed} paused={paused} resetToken={resetToken} onTelemetry={setTelemetry} />
        <Box sx={{ position: 'absolute', top: 16, left: 16, p: 1.5, color: 'white', bgcolor: 'rgba(17,24,39,.72)', backdropFilter: 'blur(8px)' }}>
          <Typography variant="h4" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 800 }}>{Math.round(telemetry.speed)}</Typography>
          <Typography variant="caption" sx={{ color: '#d8e5e8' }}>km/h</Typography>
        </Box>
        <Stack direction="row" spacing={1} sx={{ position: 'absolute', top: 16, right: 16 }}>
          <Chip label={`District ${telemetry.district}`} size="small" sx={{ bgcolor: 'rgba(17,24,39,.72)', color: 'white' }} />
          <Chip label={`${(telemetry.distance / 1000).toFixed(2)} km`} size="small" sx={{ bgcolor: 'rgba(17,24,39,.72)', color: 'white' }} />
        </Stack>
      </Box>

      <Box component="section" aria-label="Driving controls" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'auto minmax(0, 1fr)' }, gap: 3, alignItems: 'center', py: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" spacing={1}>
          <Tooltip title={paused ? 'Resume driving' : 'Pause city'}><IconButton aria-label={paused ? 'Resume driving' : 'Pause city'} onClick={() => setPaused(!paused)}>{paused ? <PlayArrowIcon /> : <PauseIcon />}</IconButton></Tooltip>
          <Tooltip title="Reset car"><IconButton aria-label="Reset car" onClick={reset}><RestartAltIcon /></IconButton></Tooltip>
          <Button variant="outlined" startIcon={<ShuffleIcon />} onClick={regenerate}>New city</Button>
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} justifyContent="flex-end">
          <Typography variant="body2" color="text.secondary"><strong>W / ↑</strong> accelerate</Typography>
          <Typography variant="body2" color="text.secondary"><strong>S / ↓</strong> reverse</Typography>
          <Typography variant="body2" color="text.secondary"><strong>A D / ← →</strong> steer</Typography>
          <Typography variant="body2" color="text.secondary"><strong>Space</strong> brake</Typography>
        </Stack>
      </Box>
      <Alert severity="info" sx={{ mt: 3 }}>Every layout is generated from a random seed. Buildings, parks, traffic routes, and colors are rebuilt locally without sending data to a server.</Alert>
    </Box>
  );
}
