import { MaterialType, MaterialDef } from './types';

// Resolution Configurations
export const RES_CONFIG = {
  LOW: {
    BLOCK_SIZE: 16,
    WIDTH: 64,
    HEIGHT: 48,
  },
  HIGH: {
    BLOCK_SIZE: 2,
    WIDTH: 512,
    HEIGHT: 384,
  }
};

export const FPS = 60;

const hexToRgb = (hex: string): [number, number, number] => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? 
    [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : 
    [0, 0, 0];
};

export interface EnhancedMaterialDef extends MaterialDef {
  rgb: [number, number, number];
}

export const defineMaterial = (def: MaterialDef): EnhancedMaterialDef => ({
  ...def,
  rgb: hexToRgb(def.color)
});

// Default Materials
export const DEFAULT_MATERIALS: Record<number, EnhancedMaterialDef> = {
  [MaterialType.EMPTY]: defineMaterial({ id: MaterialType.EMPTY, name: 'Empty', color: '#000000', behavior: 'static' }),
  [MaterialType.VOID]: defineMaterial({ id: MaterialType.VOID, name: 'Void', color: '#000000', behavior: 'static', texturePattern: 'flat' }),
  [MaterialType.STONE]: defineMaterial({ id: MaterialType.STONE, name: 'Stone', color: '#57534e', behavior: 'static', texturePattern: 'bricks' }),
  [MaterialType.SAND]: defineMaterial({ id: MaterialType.SAND, name: 'Sand', color: '#fbbf24', behavior: 'powder', density: 10, texturePattern: 'noise' }),
  [MaterialType.WATER]: defineMaterial({ id: MaterialType.WATER, name: 'Water', color: '#3b82f6', behavior: 'liquid', density: 5, viscosity: 1, texturePattern: 'waves' }),
  [MaterialType.WOOD]: defineMaterial({ id: MaterialType.WOOD, name: 'Wood', color: '#854d0e', behavior: 'static', flammable: true, texturePattern: 'checker' }),
  [MaterialType.FIRE]: defineMaterial({ id: MaterialType.FIRE, name: 'Fire', color: '#ef4444', behavior: 'fire', density: -5 }),
  [MaterialType.SMOKE]: defineMaterial({ id: MaterialType.SMOKE, name: 'Smoke', color: '#737373', behavior: 'gas', density: -1 }),
  [MaterialType.PLANT]: defineMaterial({ id: MaterialType.PLANT, name: 'Plant', color: '#22c55e', behavior: 'static', flammable: true, texturePattern: 'noise' }),
  [MaterialType.ACID]: defineMaterial({ id: MaterialType.ACID, name: 'Acid', color: '#a3e635', behavior: 'liquid', density: 4, corrosive: true, texturePattern: 'noise' }),
  [MaterialType.LAVA]: defineMaterial({ id: MaterialType.LAVA, name: 'Lava', color: '#ea580c', behavior: 'liquid', density: 20, viscosity: 5, texturePattern: 'noise' }),
  [MaterialType.STEAM]: defineMaterial({ id: MaterialType.STEAM, name: 'Steam', color: '#d4d4d8', behavior: 'gas', density: -2 }),
  [MaterialType.ICE]: defineMaterial({ id: MaterialType.ICE, name: 'Ice', color: '#a5f3fc', behavior: 'static', texturePattern: 'flat' }),
  [MaterialType.BOUNCY]: defineMaterial({ id: MaterialType.BOUNCY, name: 'Bouncy Ball', color: '#ec4899', behavior: 'bouncy', density: 8, bounciness: 0.9, texturePattern: 'flat' }),
};

export const PREMADE_ASSETS = [
  {
    id: 'cup',
    name: 'Cup',
    width: 8,
    height: 8,
    data: [
      1,0,0,0,0,0,0,1,
      1,0,0,0,0,0,0,1,
      1,0,0,0,0,0,0,1,
      1,0,0,0,0,0,0,1,
      1,0,0,0,0,0,0,1,
      1,0,0,0,0,0,0,1,
      1,1,1,1,1,1,1,1,
      0,0,0,0,0,0,0,0
    ]
  },
  {
    id: 'platform',
    name: 'Platform',
    width: 10,
    height: 2,
    data: [
      4,4,4,4,4,4,4,4,4,4,
      4,4,4,4,4,4,4,4,4,4
    ]
  },
  {
    id: 'box',
    name: 'Box',
    width: 6,
    height: 6,
    data: [
      4,4,4,4,4,4,
      4,0,0,0,0,4,
      4,0,0,0,0,4,
      4,0,0,0,0,4,
      4,0,0,0,0,4,
      4,4,4,4,4,4
    ]
  }
];
