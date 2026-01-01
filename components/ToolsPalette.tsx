import React from 'react';
import { ToolType, Asset } from '../types';
import { PREMADE_ASSETS } from '../constants';
import { Brush, Eraser, Minus, Square, Stamp } from 'lucide-react';

interface ToolsPaletteProps {
  activeTool: ToolType;
  setTool: (t: ToolType) => void;
  onSelectAsset: (a: Asset) => void;
}

const ToolsPalette: React.FC<ToolsPaletteProps> = ({ activeTool, setTool, onSelectAsset }) => {
  return (
    <div className="flex flex-col gap-4 p-4 bg-neutral-900 border-t border-neutral-800">
      <h3 className="text-xs uppercase font-bold text-neutral-500">Tools</h3>
      <div className="flex gap-2">
        <ToolBtn icon={<Brush size={18} />} active={activeTool === 'brush'} onClick={() => setTool('brush')} title="Brush" />
        <ToolBtn icon={<Eraser size={18} />} active={activeTool === 'eraser'} onClick={() => setTool('eraser')} title="Eraser" />
        <ToolBtn icon={<Minus size={18} />} active={activeTool === 'line'} onClick={() => setTool('line')} title="Line Tool" />
        <ToolBtn icon={<Square size={18} />} active={activeTool === 'rect'} onClick={() => setTool('rect')} title="Rectangle Fill" />
      </div>

      <h3 className="text-xs uppercase font-bold text-neutral-500 mt-2">Assets Library</h3>
      <div className="grid grid-cols-4 gap-2">
        {PREMADE_ASSETS.map(asset => (
           <button
             key={asset.id}
             onClick={() => onSelectAsset(asset)}
             className="flex flex-col items-center justify-center p-2 rounded bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 active:scale-95 transition-all text-[10px] text-neutral-400 gap-1 h-16"
           >
             <Stamp size={16} />
             <span>{asset.name}</span>
           </button>
        ))}
      </div>
    </div>
  );
};

const ToolBtn = ({ icon, active, onClick, title }: any) => (
  <button
    onClick={onClick}
    title={title}
    className={`p-3 rounded-lg border-2 transition-all ${active ? 'bg-purple-900/50 border-purple-500 text-purple-200' : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:bg-neutral-700'}`}
  >
    {icon}
  </button>
);

export default ToolsPalette;
