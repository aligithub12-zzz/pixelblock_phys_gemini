import React, { useRef, useEffect, useState } from 'react';
import { MaterialType, MaterialDef, ToolType, Asset } from '../types';
import { createGrid, updateGrid } from '../utils/simulation';
import { generateWorldLayout } from '../services/geminiService';

interface CanvasWorldProps {
  isRunning: boolean;
  selectedMaterial: number;
  activeTool: ToolType;
  selectedAsset: Asset | null;
  brushSize: number;
  triggerClear: number;
  generationPrompt: string | null;
  onGenerationComplete: () => void;
  gridWidth: number;
  gridHeight: number;
  blockSize: number;
  materials: Record<number, MaterialDef>;
}

const CanvasWorld: React.FC<CanvasWorldProps> = ({ 
  isRunning, 
  selectedMaterial, 
  activeTool,
  selectedAsset,
  brushSize,
  triggerClear,
  generationPrompt,
  onGenerationComplete,
  gridWidth,
  gridHeight,
  blockSize,
  materials
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<Int8Array>(createGrid(gridWidth, gridHeight));
  const requestRef = useRef<number>();
  const [hoverPos, setHoverPos] = useState<{x: number, y: number} | null>(null);
  const [dragStart, setDragStart] = useState<{x: number, y: number} | null>(null);

  // Re-initialize grid if dimensions change
  useEffect(() => {
    gridRef.current = createGrid(gridWidth, gridHeight);
  }, [gridWidth, gridHeight, triggerClear]);

  // --- Rendering Patterns Cache ---
  const patternsRef = useRef<Record<number, HTMLCanvasElement | null>>({});

  useEffect(() => {
    if (blockSize < 4) return;

    Object.values(materials).forEach((mat: MaterialDef) => {
      const pCanvas = document.createElement('canvas');
      pCanvas.width = blockSize;
      pCanvas.height = blockSize;
      const ctx = pCanvas.getContext('2d');
      if (!ctx) return;

      // Base color
      ctx.fillStyle = mat.color;
      ctx.fillRect(0, 0, blockSize, blockSize);

      // Texture Generation
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      
      switch (mat.texturePattern) {
        case 'noise':
          for(let i=0; i<4; i++) {
            ctx.fillRect(Math.random()*blockSize, Math.random()*blockSize, 2, 2);
          }
          break;
        case 'bricks':
          ctx.fillRect(0, 0, blockSize, 2);
          ctx.fillRect(0, 0, 2, blockSize);
          break;
        case 'checker':
          ctx.fillRect(0, 0, blockSize/2, blockSize/2);
          ctx.fillRect(blockSize/2, blockSize/2, blockSize/2, blockSize/2);
          break;
        case 'waves':
          ctx.fillRect(0, blockSize/2, blockSize, 2);
          break;
        default: // flat
          break;
      }
      
      // Bevel
      ctx.fillStyle = "rgba(0,0,0,0.1)";
      ctx.fillRect(0, blockSize-2, blockSize, 2);
      ctx.fillRect(blockSize-2, 0, 2, blockSize);

      patternsRef.current[mat.id] = pCanvas;
    });
  }, [blockSize, materials]);

  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const imageDataRef = useRef<ImageData | null>(null);

  useEffect(() => {
    if (blockSize <= 4) {
      offscreenRef.current = document.createElement('canvas');
      offscreenRef.current.width = gridWidth;
      offscreenRef.current.height = gridHeight;
      const ctx = offscreenRef.current.getContext('2d', { willReadFrequently: true });
      if (ctx) imageDataRef.current = ctx.createImageData(gridWidth, gridHeight);
    } else {
      offscreenRef.current = null;
      imageDataRef.current = null;
    }
  }, [gridWidth, gridHeight, blockSize]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    if (isRunning) {
      gridRef.current = updateGrid(gridRef.current, gridWidth, gridHeight, materials);
    }

    const grid = gridRef.current;

    // Fast Path (Pixels)
    if (blockSize <= 4 && imageDataRef.current && offscreenRef.current) {
        const imgData = imageDataRef.current;
        const data = imgData.data;
        for (let i = 0; i < grid.length; i++) {
          const type = grid[i];
          const offset = i * 4;
          if (type === MaterialType.EMPTY) {
             data[offset] = 23; data[offset+1] = 23; data[offset+2] = 23; data[offset+3] = 255;
          } else {
             const mat = materials[type] || materials[MaterialType.SAND];
             const rgb = (mat as any).rgb || [255,0,255];
             data[offset] = rgb[0]; data[offset+1] = rgb[1]; data[offset+2] = rgb[2]; data[offset+3] = 255;
          }
        }
        const offCtx = offscreenRef.current.getContext('2d');
        if (offCtx) {
           offCtx.putImageData(imgData, 0, 0);
           ctx.imageSmoothingEnabled = false;
           ctx.drawImage(offscreenRef.current, 0, 0, canvas.width, canvas.height);
        }
    } 
    // Block Path
    else {
        ctx.fillStyle = '#171717';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const patterns = patternsRef.current;
        for (let y = 0; y < gridHeight; y++) {
          for (let x = 0; x < gridWidth; x++) {
            const type = grid[y * gridWidth + x];
            if (type !== MaterialType.EMPTY) {
              const pat = patterns[type];
              if (pat) ctx.drawImage(pat, x * blockSize, y * blockSize);
              else {
                ctx.fillStyle = materials[type]?.color || '#f0f';
                ctx.fillRect(x * blockSize, y * blockSize, blockSize, blockSize);
              }
            }
          }
        }
    }

    // Tools Preview
    if (hoverPos) {
       const cellX = Math.floor(hoverPos.x / blockSize);
       const cellY = Math.floor(hoverPos.y / blockSize);

       ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
       ctx.lineWidth = 2;

       if (activeTool === 'stamp' && selectedAsset) {
          ctx.strokeRect(cellX * blockSize, cellY * blockSize, selectedAsset.width * blockSize, selectedAsset.height * blockSize);
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = "#fff";
          // Quick preview of asset shape?
          ctx.globalAlpha = 1.0;
       } else if (activeTool === 'rect' && dragStart) {
          const startX = Math.floor(dragStart.x / blockSize);
          const startY = Math.floor(dragStart.y / blockSize);
          const w = (cellX - startX + 1) * blockSize;
          const h = (cellY - startY + 1) * blockSize;
          ctx.strokeRect(startX * blockSize, startY * blockSize, w, h);
       } else if (activeTool === 'line' && dragStart) {
          ctx.beginPath();
          ctx.moveTo(dragStart.x, dragStart.y); // Pixel coords
          ctx.lineTo(hoverPos.x, hoverPos.y);
          ctx.stroke();
       } else {
         // Brush preview
         const size = brushSize * blockSize;
         const offset = Math.floor((brushSize - 1) / 2) * blockSize;
         const dX = cellX * blockSize - offset;
         const dY = cellY * blockSize - offset;
         ctx.strokeRect(dX, dY, size, size);
       }
    }

    requestRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(draw);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  });

  // --- Logic ---

  const getGridCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return {x:0, y:0};
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const drawLine = (x0: number, y0: number, x1: number, y1: number, mat: number) => {
     let dx = Math.abs(x1 - x0);
     let dy = Math.abs(y1 - y0);
     let sx = (x0 < x1) ? 1 : -1;
     let sy = (y0 < y1) ? 1 : -1;
     let err = dx - dy;

     while(true) {
       if (x0 >= 0 && x0 < gridWidth && y0 >= 0 && y0 < gridHeight) {
          // Apply brush size to line? Just 1px for now for simplicity
          gridRef.current[y0 * gridWidth + x0] = mat;
       }
       if (x0 === x1 && y0 === y1) break;
       let e2 = 2 * err;
       if (e2 > -dy) { err -= dy; x0 += sx; }
       if (e2 < dx) { err += dx; y0 += sy; }
     }
  };

  const applyTool = (x: number, y: number, isDrag: boolean) => {
    const gx = Math.floor(x / blockSize);
    const gy = Math.floor(y / blockSize);
    const mat = activeTool === 'eraser' ? MaterialType.EMPTY : selectedMaterial;

    if (activeTool === 'brush' || activeTool === 'eraser') {
       const half = Math.floor(brushSize / 2);
       const isEven = brushSize % 2 === 0;
       const startX = gx - half;
       const endX = gx + half + (isEven ? -1 : 0);
       const startY = gy - half;
       const endY = gy + half + (isEven ? -1 : 0);

       for (let py = startY; py <= endY; py++) {
         for (let px = startX; px <= endX; px++) {
            if (px >= 0 && px < gridWidth && py >= 0 && py < gridHeight) {
               gridRef.current[py * gridWidth + px] = mat;
            }
         }
       }
    } else if (activeTool === 'stamp' && selectedAsset && !isDrag) {
       // Stamp once
       for(let sy=0; sy<selectedAsset.height; sy++) {
         for(let sx=0; sx<selectedAsset.width; sx++) {
            const assetVal = selectedAsset.data[sy * selectedAsset.width + sx];
            if (assetVal !== 0) {
              const tx = gx + sx;
              const ty = gy + sy;
              if (tx >= 0 && tx < gridWidth && ty >= 0 && ty < gridHeight) {
                gridRef.current[ty * gridWidth + tx] = assetVal;
              }
            }
         }
       }
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const {x, y} = getGridCoords(e.clientX, e.clientY);
    if (activeTool === 'line' || activeTool === 'rect') {
       setDragStart({x, y});
    } else {
       applyTool(x, y, false);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const {x, y} = getGridCoords(e.clientX, e.clientY);
    setHoverPos({x, y});
    if (e.buttons === 1) {
      if (activeTool === 'brush' || activeTool === 'eraser') {
        applyTool(x, y, true);
      }
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    const {x, y} = getGridCoords(e.clientX, e.clientY);
    
    if (dragStart) {
       const startGx = Math.floor(dragStart.x / blockSize);
       const startGy = Math.floor(dragStart.y / blockSize);
       const endGx = Math.floor(x / blockSize);
       const endGy = Math.floor(y / blockSize);
       const mat = selectedMaterial;

       if (activeTool === 'line') {
          drawLine(startGx, startGy, endGx, endGy, mat);
       } else if (activeTool === 'rect') {
          const x0 = Math.min(startGx, endGx);
          const x1 = Math.max(startGx, endGx);
          const y0 = Math.min(startGy, endGy);
          const y1 = Math.max(startGy, endGy);
          for(let py=y0; py<=y1; py++) {
            for(let px=x0; px<=x1; px++) {
               if (px>=0 && px<gridWidth && py>=0 && py<gridHeight) gridRef.current[py*gridWidth+px] = mat;
            }
          }
       }
       setDragStart(null);
    }
  };

  useEffect(() => {
    if (generationPrompt) {
      const runGen = async () => {
         const newGrid = await generateWorldLayout(generationPrompt, gridWidth, gridHeight);
         if (newGrid) {
            gridRef.current = newGrid;
         }
         onGenerationComplete();
      };
      runGen();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generationPrompt]);

  return (
    <div className="relative shadow-2xl rounded-lg overflow-hidden border-4 border-neutral-700 bg-black cursor-none">
      <canvas
        ref={canvasRef}
        width={gridWidth * blockSize}
        height={gridHeight * blockSize}
        className="touch-none block"
        style={{ 
            imageRendering: 'pixelated',
            maxWidth: '100%',
            height: 'auto',
            maxHeight: '60vh', 
        }}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => { setHoverPos(null); setDragStart(null); }}
      />
    </div>
  );
};

export default CanvasWorld;