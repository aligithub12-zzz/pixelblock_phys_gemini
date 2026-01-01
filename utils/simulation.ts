import { MaterialType, MaterialBehavior, MaterialDef } from '../types';

const rand = (chance: number) => Math.random() < chance;

export const createGrid = (width: number, height: number): Int8Array => {
  return new Int8Array(width * height).fill(MaterialType.EMPTY);
};

export const updateGrid = (
  grid: Int8Array, 
  width: number, 
  height: number,
  materials: Record<number, MaterialDef>
): Int8Array => {
  const moved = new Uint8Array(grid.length); 
  const newGrid = new Int8Array(grid); 

  const idx = (x: number, y: number) => y * width + x;

  // Bottom to Top
  for (let y = height - 1; y >= 0; y--) {
    // Random scan direction
    const startX = Math.random() > 0.5 ? 0 : width - 1;
    const step = startX === 0 ? 1 : -1;
    
    for (let i = 0; i < width; i++) {
      const x = startX + (i * step);
      const currentIdx = idx(x, y);
      
      if (moved[currentIdx]) continue;
      
      const type = newGrid[currentIdx];
      if (type === MaterialType.EMPTY || type === MaterialType.VOID) continue;

      const mat = materials[type];
      if (!mat) continue;

      if (mat.corrosive) {
        processAcid(newGrid, materials, x, y, width, height, currentIdx);
      }

      switch (mat.behavior) {
        case 'powder':
          updatePowder(newGrid, moved, materials, width, height, x, y, currentIdx, mat);
          break;
        case 'liquid':
          updateLiquid(newGrid, moved, materials, width, height, x, y, currentIdx, mat);
          break;
        case 'gas':
          updateGas(newGrid, moved, materials, width, height, x, y, currentIdx, mat);
          break;
        case 'fire':
          updateFire(newGrid, moved, materials, width, height, x, y, currentIdx);
          break;
        case 'bouncy':
          updateBouncy(newGrid, moved, materials, width, height, x, y, currentIdx);
          break;
        case 'static':
        default:
          break;
      }
    }
  }

  return newGrid;
};

// --- Physics Behaviors ---

const processAcid = (
  grid: Int8Array, 
  mats: Record<number, MaterialDef>, 
  x: number, 
  y: number, 
  w: number, 
  h: number, 
  i: number
) => {
  const neighbors = [
    (y + 1) * w + x, // Down
    (y - 1) * w + x, // Up
    y * w + (x + 1), // Right
    y * w + (x - 1)  // Left
  ];

  for (const n of neighbors) {
    if (n >= 0 && n < grid.length) {
      const target = grid[n];
      if (target !== MaterialType.EMPTY && target !== MaterialType.VOID && target !== grid[i]) {
        // Acid dissolves EVERYTHING except Void and itself
        if (rand(0.1)) {
           grid[i] = MaterialType.EMPTY; // Uses itself up occasionally
        }
        grid[n] = MaterialType.SMOKE; // Destroy target
        return; 
      }
    }
  }
};

const updatePowder = (
  grid: Int8Array, 
  moved: Uint8Array, 
  mats: Record<number, MaterialDef>,
  w: number, 
  h: number, 
  x: number, 
  y: number,
  i: number,
  mat: MaterialDef
) => {
  if (y >= h - 1) return;
  
  const down = i + w;
  const downLeft = i + w - 1;
  const downRight = i + w + 1;

  // Fall
  if (canDisplace(grid, mats, down, mat.density)) {
    moveOrSwap(grid, moved, i, down);
  } else {
    // Pile
    const canLeft = x > 0 && canDisplace(grid, mats, downLeft, mat.density);
    const canRight = x < w - 1 && canDisplace(grid, mats, downRight, mat.density);

    if (canLeft && canRight) {
      moveOrSwap(grid, moved, i, Math.random() > 0.5 ? downLeft : downRight);
    } else if (canLeft) {
      moveOrSwap(grid, moved, i, downLeft);
    } else if (canRight) {
      moveOrSwap(grid, moved, i, downRight);
    }
  }
};

const updateLiquid = (
  grid: Int8Array, 
  moved: Uint8Array, 
  mats: Record<number, MaterialDef>,
  w: number, 
  h: number, 
  x: number, 
  y: number,
  i: number,
  mat: MaterialDef
) => {
  if (y >= h - 1) return;

  const down = i + w;
  
  // Fall
  if (canDisplace(grid, mats, down, mat.density)) {
    moveOrSwap(grid, moved, i, down);
    return;
  }

  // Flow sideways
  const dir = Math.random() > 0.5 ? 1 : -1;
  const flowRate = mat.viscosity || 1; 

  for (let s = 1; s <= flowRate; s++) {
    const tx = x + (dir * s);
    if (tx >= 0 && tx < w) {
      const target = y * w + tx;
      if (canDisplace(grid, mats, target, mat.density)) {
        moveOrSwap(grid, moved, i, target);
        return;
      }
    } else {
      break;
    }
  }
  // Try other way if failed
  for (let s = 1; s <= flowRate; s++) {
    const tx = x - (dir * s);
    if (tx >= 0 && tx < w) {
      const target = y * w + tx;
      if (canDisplace(grid, mats, target, mat.density)) {
        moveOrSwap(grid, moved, i, target);
        return;
      }
    } else {
      break;
    }
  }
};

const updateGas = (
  grid: Int8Array, 
  moved: Uint8Array, 
  mats: Record<number, MaterialDef>,
  w: number, 
  h: number, 
  x: number, 
  y: number,
  i: number,
  mat: MaterialDef
) => {
  if (y <= 0) return;
  
  const up = i - w;
  const upLeft = i - w - 1;
  const upRight = i - w + 1;

  if (rand(0.02)) {
     grid[i] = MaterialType.EMPTY; // Dissipate
     return;
  }

  if (canDisplace(grid, mats, up, mat.density)) {
    moveOrSwap(grid, moved, i, up);
  } else {
    const canLeft = x > 0 && canDisplace(grid, mats, upLeft, mat.density);
    const canRight = x < w - 1 && canDisplace(grid, mats, upRight, mat.density);

    if (canLeft && canRight) {
      moveOrSwap(grid, moved, i, Math.random() > 0.5 ? upLeft : upRight);
    } else if (canLeft) {
       moveOrSwap(grid, moved, i, upLeft);
    } else if (canRight) {
       moveOrSwap(grid, moved, i, upRight);
    } else {
       // Drift sideways
        const left = i - 1;
        const right = i + 1;
        if (x>0 && grid[left] === MaterialType.EMPTY && rand(0.5)) moveOrSwap(grid, moved, i, left);
        else if (x<w-1 && grid[right] === MaterialType.EMPTY) moveOrSwap(grid, moved, i, right);
    }
  }
};

const updateFire = (grid: Int8Array, moved: Uint8Array, mats: Record<number, MaterialDef>, w: number, h: number, x: number, y: number, i: number) => {
  if (rand(0.1)) {
    grid[i] = MaterialType.EMPTY;
    return;
  }
  // Rise randomly
  if (y > 0 && rand(0.5)) {
    const up = i - w;
    if (grid[up] === MaterialType.EMPTY) moveOrSwap(grid, moved, i, up);
  }

  // Ignite neighbors
  const neighbors = [i-w, i+w, i-1, i+1];
  for (const n of neighbors) {
    if (n >= 0 && n < grid.length) {
      const targetMat = mats[grid[n]];
      if (targetMat && targetMat.flammable && rand(0.1)) {
        grid[n] = MaterialType.FIRE;
        moved[n] = 1;
      } else if (targetMat && targetMat.id === MaterialType.WATER) {
        grid[i] = MaterialType.EMPTY;
        grid[n] = MaterialType.STEAM;
      }
    }
  }
};

const updateBouncy = (
  grid: Int8Array, 
  moved: Uint8Array, 
  mats: Record<number, MaterialDef>,
  w: number, 
  h: number, 
  x: number, 
  y: number,
  i: number
) => {
  if (y >= h - 1) return;

  const down = i + w;
  
  if (grid[down] === MaterialType.EMPTY) {
     moveOrSwap(grid, moved, i, down);
  } else {
     // Hit something. Bounce up or sideways randomly
     const up = i - w;
     const left = i - 1;
     const right = i + 1;
     
     if (y > 0 && grid[up] === MaterialType.EMPTY && rand(0.8)) { // 80% chance to bounce up
        moveOrSwap(grid, moved, i, up); 
     } else if (x > 0 && grid[left] === MaterialType.EMPTY && rand(0.5)) {
        moveOrSwap(grid, moved, i, left);
     } else if (x < w-1 && grid[right] === MaterialType.EMPTY) {
        moveOrSwap(grid, moved, i, right);
     }
  }
};

// --- Helpers ---

const canDisplace = (grid: Int8Array, mats: Record<number, MaterialDef>, targetIdx: number, myDensity: number = 0): boolean => {
  const targetType = grid[targetIdx];
  if (targetType === MaterialType.EMPTY) return true;
  if (targetType === MaterialType.VOID) return false;
  
  const targetMat = mats[targetType];
  if (!targetMat) return false;

  // Static/Solid things usually don't move for density
  if (targetMat.behavior === 'static' || targetMat.behavior === 'bouncy') return false;

  // Density check (heavier displaces lighter)
  const targetDensity = targetMat.density || 0;
  return myDensity > targetDensity;
};

const moveOrSwap = (grid: Int8Array, moved: Uint8Array, from: number, to: number) => {
  const temp = grid[to];
  grid[to] = grid[from];
  grid[from] = temp;
  moved[to] = 1;
  moved[from] = 1;
};