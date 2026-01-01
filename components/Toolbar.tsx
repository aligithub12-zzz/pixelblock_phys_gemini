import React from 'react';
import { MaterialType } from '../types';
import { DEFAULT_MATERIALS as MATERIALS } from '../constants';
import { Eraser, Play, Pause, Trash2, Wand2, Grid, Box } from 'lucide-react';

interface ToolbarProps {
  selectedMaterial: MaterialType;
  onSelectMaterial: (m: MaterialType) => void;
  isRunning: boolean;
  onToggleRun: () => void;
  onClear: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
  brushSize: number;
  setBrushSize: (s: number) => void;
  useHighRes: boolean;
  setUseHighRes: (v: boolean) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  selectedMaterial,
  onSelectMaterial,
  isRunning,
  onToggleRun,
  onClear,
  onGenerate,
  isGenerating,
  brushSize,
  setBrushSize,
  useHighRes,
  setUseHighRes
}) => {
  
  const categories = {
    'Solids': [MaterialType.STONE, MaterialType.WOOD, MaterialType.PLANT, MaterialType.ICE],
    'Powders': [MaterialType.SAND],
    'Liquids': [MaterialType.WATER, MaterialType.ACID, MaterialType.LAVA],
    'Gases/Energy': [MaterialType.FIRE, MaterialType.STEAM, MaterialType.SMOKE],
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 p-4 bg-neutral-900 border-t border-neutral-800 text-xs md:text-sm select-none">
      
      {/* Controls Group */}
      <div className="flex items-center gap-2 pr-4 border-r border-neutral-800">
        <button 
          onClick={onToggleRun}
          className={`p-3 rounded-lg border-2 transition-all active:scale-95 ${isRunning ? 'bg-amber-900/50 border-amber-600 text-amber-200' : 'bg-green-900/50 border-green-600 text-green-200'}`}
          title={isRunning ? "Pause Simulation" : "Run Simulation"}
        >
          {isRunning ? <Pause size={18} /> : <Play size={18} />}
        </button>

        <button 
          onClick={onClear}
          className="p-3 rounded-lg border-2 border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-all active:scale-95"
          title="Clear World"
        >
          <Trash2 size={18} />
        </button>

        <button 
          onClick={() => setUseHighRes(!useHighRes)}
          className={`p-3 rounded-lg border-2 transition-all active:scale-95 flex items-center justify-center gap-1 w-28 ${useHighRes ? 'bg-blue-900/50 border-blue-500 text-blue-200' : 'bg-neutral-800 border-neutral-700 text-neutral-400'}`}
          title="Toggle Pixel Smoothness (Resolution)"
        >
          {useHighRes ? <Grid size={18} /> : <Box size={18} />}
          <span>{useHighRes ? "Smooth" : "Blocky"}</span>
        </button>

        <button 
          onClick={onGenerate}
          disabled={isGenerating}
          className={`p-3 rounded-lg border-2 transition-all active:scale-95 flex gap-2 items-center ${isGenerating ? 'border-purple-500/50 text-purple-500/50 cursor-wait' : 'border-purple-600 bg-purple-900/30 text-purple-300 hover:bg-purple-900/50'}`}
          title="Generate with Gemini"
        >
          <Wand2 size={18} className={isGenerating ? "animate-spin" : ""} />
          <span className="hidden lg:inline">AI Build</span>
        </button>
      </div>

      {/* Brush Size */}
      <div className="flex flex-col justify-center gap-1 pr-4 border-r border-neutral-800 w-24">
        <label className="text-neutral-500 text-[10px] uppercase font-bold">Size: {brushSize}</label>
        <input 
          type="range" 
          min="1" 
          max="10" 
          step="1" 
          value={brushSize}
          onChange={(e) => setBrushSize(parseInt(e.target.value))}
          className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-neutral-200"
        />
      </div>

      {/* Material Groups */}
      <div className="flex-1 flex gap-4 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
        <div className="flex flex-col justify-center min-w-fit">
           <button
            onClick={() => onSelectMaterial(MaterialType.EMPTY)}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg border-2 transition-all ${selectedMaterial === MaterialType.EMPTY ? 'border-white bg-neutral-700' : 'border-neutral-700 bg-neutral-800 hover:bg-neutral-700'}`}
            title="Eraser"
          >
            <Eraser size={20} className="text-pink-300" />
          </button>
        </div>

        {Object.entries(categories).map(([category, items]) => (
          <div key={category} className="flex flex-col gap-1 min-w-fit">
            <span className="text-[10px] text-neutral-500 uppercase font-bold px-1">{category}</span>
            <div className="flex gap-1">
              {items.map(m => {
                const def = MATERIALS[m];
                const isSelected = selectedMaterial === m;
                return (
                  <button
                    key={m}
                    onClick={() => onSelectMaterial(m)}
                    className={`w-10 h-10 rounded shadow-sm border-2 transition-transform hover:-translate-y-1 active:scale-95
                      ${isSelected ? 'border-white ring-2 ring-white/20' : 'border-transparent'}
                    `}
                    style={{ backgroundColor: def.color }}
                    title={def.name}
                  >
                    {/* Visual indicator handled by color */}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Toolbar;