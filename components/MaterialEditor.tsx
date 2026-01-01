import React, { useState } from 'react';
import { MaterialDef, MaterialBehavior, MaterialType } from '../types';
import { X, Save, Plus } from 'lucide-react';

interface MaterialEditorProps {
  onSave: (mat: MaterialDef) => void;
  onClose: () => void;
}

const MaterialEditor: React.FC<MaterialEditorProps> = ({ onSave, onClose }) => {
  const [name, setName] = useState("New Material");
  const [color, setColor] = useState("#ff00ff");
  const [behavior, setBehavior] = useState<MaterialBehavior>('powder');
  const [density, setDensity] = useState(10);
  const [isAcid, setIsAcid] = useState(false);
  const [pattern, setPattern] = useState<any>('flat');

  const handleSubmit = () => {
    // Generate a random ID for custom material > 100
    const id = Math.floor(Math.random() * 9000) + 100;
    
    const newMat: MaterialDef = {
      id,
      name,
      color,
      behavior,
      density,
      corrosive: isAcid,
      texturePattern: pattern,
      viscosity: behavior === 'liquid' ? 5 : undefined
    };

    onSave(newMat);
    onClose();
  };

  return (
    <div className="bg-neutral-900 border border-neutral-700 rounded-lg p-4 w-full text-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-pixel text-amber-400">Create Material</h3>
        <button onClick={onClose}><X size={16} /></button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-neutral-500 text-xs uppercase font-bold mb-1">Name</label>
          <input 
            type="text" 
            value={name} 
            onChange={e => setName(e.target.value)}
            className="w-full bg-neutral-800 border border-neutral-700 rounded px-2 py-1"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
             <label className="block text-neutral-500 text-xs uppercase font-bold mb-1">Color</label>
             <div className="flex gap-2">
               <input 
                 type="color" 
                 value={color} 
                 onChange={e => setColor(e.target.value)}
                 className="h-8 w-8 rounded cursor-pointer bg-transparent"
               />
               <input 
                  type="text" 
                  value={color}
                  onChange={e => setColor(e.target.value)}
                  className="flex-1 bg-neutral-800 border border-neutral-700 rounded px-2 py-1 font-mono text-xs"
               />
             </div>
          </div>
          <div>
             <label className="block text-neutral-500 text-xs uppercase font-bold mb-1">Texture</label>
             <select 
               value={pattern} 
               onChange={e => setPattern(e.target.value)}
               className="w-full bg-neutral-800 border border-neutral-700 rounded px-2 py-1"
             >
               <option value="flat">Flat</option>
               <option value="noise">Noise</option>
               <option value="bricks">Bricks</option>
               <option value="checker">Checker</option>
               <option value="waves">Waves</option>
             </select>
          </div>
        </div>

        <div>
           <label className="block text-neutral-500 text-xs uppercase font-bold mb-1">Behavior</label>
           <div className="grid grid-cols-3 gap-2">
             {['static', 'powder', 'liquid', 'gas', 'fire', 'bouncy'].map(b => (
               <button
                 key={b}
                 onClick={() => setBehavior(b as MaterialBehavior)}
                 className={`px-2 py-1 rounded text-xs capitalize border ${behavior === b ? 'bg-purple-900 border-purple-500 text-white' : 'bg-neutral-800 border-neutral-700 text-neutral-400'}`}
               >
                 {b}
               </button>
             ))}
           </div>
        </div>

        <div>
          <label className="block text-neutral-500 text-xs uppercase font-bold mb-1">
             Density ({density})
          </label>
          <input 
            type="range" min="-10" max="100" value={density} 
            onChange={e => setDensity(Number(e.target.value))}
            className="w-full accent-purple-500"
          />
          <p className="text-[10px] text-neutral-600">Higher density sinks below lower density.</p>
        </div>

        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            id="acidCheck"
            checked={isAcid}
            onChange={e => setIsAcid(e.target.checked)}
            className="rounded bg-neutral-800 border-neutral-700 accent-green-500"
          />
          <label htmlFor="acidCheck" className="text-neutral-300">Highly Corrosive (Acid)</label>
        </div>

        <button 
          onClick={handleSubmit}
          className="w-full py-2 bg-green-700 hover:bg-green-600 text-white rounded font-bold flex items-center justify-center gap-2"
        >
          <Plus size={16} /> Save Material
        </button>
      </div>
    </div>
  );
};

export default MaterialEditor;
