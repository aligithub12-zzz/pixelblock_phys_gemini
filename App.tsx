import React, { useState, useMemo } from 'react';
import CanvasWorld from './components/CanvasWorld';
import Toolbar from './components/Toolbar';
import MaterialEditor from './components/MaterialEditor';
import ToolsPalette from './components/ToolsPalette';
import { MaterialType, MaterialDef, ToolType, Asset } from './types';
import { RES_CONFIG, DEFAULT_MATERIALS, defineMaterial } from './constants';
import { X, Sparkles, Plus } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [materials, setMaterials] = useState<Record<number, MaterialDef>>(DEFAULT_MATERIALS);
  const [selectedMaterial, setSelectedMaterial] = useState<number>(MaterialType.SAND);
  const [activeTool, setActiveTool] = useState<ToolType>('brush');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  
  const [isRunning, setIsRunning] = useState(true);
  const [brushSize, setBrushSize] = useState(2);
  const [triggerClear, setTriggerClear] = useState(0);
  const [useHighRes, setUseHighRes] = useState(false);
  const [showEditor, setShowEditor] = useState(false);

  // Gemini State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationPrompt, setGenerationPrompt] = useState<string | null>(null);
  const [showPromptInput, setShowPromptInput] = useState(false);
  const [promptText, setPromptText] = useState("");

  const currentConfig = useHighRes ? RES_CONFIG.HIGH : RES_CONFIG.LOW;

  const handleSaveMaterial = (newMat: MaterialDef) => {
    // Add RGB for fast rendering
    const enhanced = defineMaterial(newMat);
    setMaterials(prev => ({ ...prev, [newMat.id]: enhanced }));
    setSelectedMaterial(newMat.id);
  };

  const handleSelectAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setActiveTool('stamp');
  };

  return (
    <div className="min-h-screen bg-neutral-950 font-sans text-neutral-200 overflow-y-auto">
      
      <div className="flex flex-col items-center py-8">
        
        {/* Header */}
        <div className="w-full max-w-5xl px-4 flex justify-between items-end mb-4">
          <div>
            <h1 className="text-3xl font-pixel text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-purple-500 mb-2">
              PixelBlocks
            </h1>
            <p className="text-sm text-neutral-500 font-mono">
              {useHighRes ? "High Res Mode // 2px Physics" : "Retro Mode // 16px Blocks"}
            </p>
          </div>
          <button 
             onClick={() => setShowPromptInput(true)}
             className="flex items-center gap-2 px-4 py-2 bg-purple-900/40 text-purple-300 border border-purple-600 rounded-lg hover:bg-purple-900/60 transition"
          >
             <Sparkles size={16} />
             AI Generate
          </button>
        </div>

        {/* Main Canvas Area */}
        <div className="w-full max-w-5xl px-4 mb-6 flex justify-center">
          <CanvasWorld 
            isRunning={isRunning}
            selectedMaterial={selectedMaterial}
            activeTool={activeTool}
            selectedAsset={selectedAsset}
            brushSize={brushSize}
            triggerClear={triggerClear}
            generationPrompt={generationPrompt}
            onGenerationComplete={() => {
              setIsGenerating(false);
              setGenerationPrompt(null);
            }}
            gridWidth={currentConfig.WIDTH}
            gridHeight={currentConfig.HEIGHT}
            blockSize={currentConfig.BLOCK_SIZE}
            materials={materials}
          />
        </div>

        {/* UI Container */}
        <div className="w-full max-w-5xl px-4 grid grid-cols-1 lg:grid-cols-3 gap-6 pb-20">
          
          {/* Left Column: Toolbar & Tools */}
          <div className="flex flex-col gap-6">
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-lg">
               <Toolbar 
                  selectedMaterial={selectedMaterial}
                  onSelectMaterial={setSelectedMaterial}
                  isRunning={isRunning}
                  onToggleRun={() => setIsRunning(!isRunning)}
                  onClear={() => setTriggerClear(c => c + 1)}
                  onGenerate={() => setShowPromptInput(true)}
                  isGenerating={isGenerating}
                  brushSize={brushSize}
                  setBrushSize={setBrushSize}
                  useHighRes={useHighRes}
                  setUseHighRes={setUseHighRes}
                />
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-lg">
               <ToolsPalette 
                  activeTool={activeTool} 
                  setTool={setActiveTool} 
                  onSelectAsset={handleSelectAsset}
               />
            </div>
          </div>

          {/* Right Column: Material Library & Editor */}
          <div className="lg:col-span-2 flex flex-col gap-4">
             {showEditor ? (
                <MaterialEditor 
                  onSave={handleSaveMaterial}
                  onClose={() => setShowEditor(false)}
                />
             ) : (
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 shadow-lg">
                   <div className="flex justify-between items-center mb-4 border-b border-neutral-800 pb-2">
                      <h3 className="font-pixel text-neutral-400">Materials</h3>
                      <button 
                        onClick={() => setShowEditor(true)}
                        className="flex items-center gap-1 text-xs bg-green-900 text-green-200 px-2 py-1 rounded border border-green-700 hover:bg-green-800"
                      >
                        <Plus size={14} /> Create Custom
                      </button>
                   </div>
                   
                   <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                      {Object.values(materials).filter((m: MaterialDef) => m.id !== MaterialType.EMPTY).map((m: MaterialDef) => (
                         <button
                           key={m.id}
                           onClick={() => { setSelectedMaterial(m.id); setActiveTool('brush'); }}
                           className={`flex flex-col items-center gap-1 group`}
                         >
                            <div 
                              className={`w-12 h-12 rounded-lg border-2 transition-all shadow-sm ${selectedMaterial === m.id ? 'border-white scale-110 ring-2 ring-white/20' : 'border-transparent opacity-80 group-hover:opacity-100 group-hover:-translate-y-1'}`}
                              style={{ backgroundColor: m.color }}
                            />
                            <span className="text-[10px] text-neutral-500 truncate w-full text-center">{m.name}</span>
                         </button>
                      ))}
                   </div>
                </div>
             )}
          </div>

        </div>

        {/* Modal Prompt Input */}
        {showPromptInput && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-neutral-900 border border-neutral-700 rounded-xl p-6 w-full max-w-lg shadow-2xl relative">
              <button 
                onClick={() => setShowPromptInput(false)}
                className="absolute top-4 right-4 text-neutral-500 hover:text-white"
              >
                <X size={20} />
              </button>
              <div className="flex items-center gap-3 mb-4 text-purple-400">
                <Sparkles size={24} />
                <h2 className="text-xl font-bold font-pixel">World Gen</h2>
              </div>
              <textarea 
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="e.g. A futuristic city ruins..."
                className="w-full h-32 bg-black border border-neutral-700 rounded-lg p-3 text-neutral-200 focus:outline-none focus:border-purple-500 resize-none mb-4 font-mono text-sm"
                autoFocus
              />
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setShowPromptInput(false)}
                  className="px-4 py-2 rounded-lg text-neutral-400 hover:bg-neutral-800 transition"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    if(promptText.trim()) {
                      setIsGenerating(true);
                      setGenerationPrompt(promptText);
                      setShowPromptInput(false);
                    }
                  }}
                  className="px-6 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold transition shadow-lg shadow-purple-900/20"
                >
                  Generate
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default App;