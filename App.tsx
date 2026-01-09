import React, { useState } from 'react';
import { AspectRatio, Resolution, GenSettings, GeneratedImageDisplay } from './types';
import { MAX_GEN_COUNT, RESOLUTIONS, STYLES, DEFAULT_WEBHOOK_URL, DEFAULT_MODEL } from './constants';
import AspectRatioSelector from './components/AspectRatioSelector';
import ImageUploader from './components/ImageUploader';
import ResultGallery from './components/ResultGallery';
import SettingsModal from './components/SettingsModal';
import { generateImages } from './services/api';
import { Sparkles, Image as ImageIcon, Zap, AlertCircle, Wand2, ChevronUp, ChevronDown, Settings, Cpu } from 'lucide-react';

function App() {
  // --- State ---
  const [prompt, setPrompt] = useState('');
  const [aspect, setAspect] = useState<AspectRatio>(AspectRatio.Square);
  const [resolution, setResolution] = useState<Resolution>(Resolution.R1K);
  const [count, setCount] = useState<number>(1);
  const [refImages, setRefImages] = useState<File[]>([]);
  
  // Webhook Configuration State
  const [webhookUrl, setWebhookUrl] = useState(DEFAULT_WEBHOOK_URL);
  const [showSettings, setShowSettings] = useState(false);
  
  // Style State
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [isStylePanelOpen, setIsStylePanelOpen] = useState(false);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<GeneratedImageDisplay[]>([]);
  const [error, setError] = useState<string | null>(null);

  // --- Handlers ---

  const handleStyleToggle = (styleId: string) => {
    if (selectedStyle === styleId) {
      setSelectedStyle(null); 
    } else {
      setSelectedStyle(styleId);
    }
  };

  // Clear history and revoke Blob URLs to prevent memory leaks
  const handleClearHistory = () => {
    if (results.length > 0) {
      // Revoke Object URLs if they were created by us (isBase64=true usually implies we made a blob url)
      results.forEach(img => {
        if (img.isBase64 && img.url.startsWith('blob:')) {
          URL.revokeObjectURL(img.url);
        }
      });
      setResults([]);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    if (!webhookUrl) {
      setError("请先点击右上角设置图标配置 Webhook URL");
      setShowSettings(true);
      return;
    }

    setIsGenerating(true);
    setError(null);
    // REMOVED: setResults([]); -> We now keep the history!

    const styleObj = STYLES.find(s => s.id === selectedStyle);
    const styleSuffix = styleObj ? `, ${styleObj.prompt}` : '';
    const finalPrompt = `${prompt}${styleSuffix}`;

    const settings: GenSettings = {
      prompt: finalPrompt,
      aspect,
      sizePreset: resolution,
      count,
      model: DEFAULT_MODEL, 
      referenceImages: refImages,
    };

    try {
      const newImages = await generateImages(settings, webhookUrl);
      // Prepend new images to the list (Newest first)
      setResults(prev => [...newImages, ...prev]);
    } catch (err: any) {
      setError(err.message || "发生未知错误。");
    } finally {
      setIsGenerating(false);
    }
  };

  const currentStyleLabel = STYLES.find(s => s.id === selectedStyle)?.label || "未选择";

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        webhookUrl={webhookUrl}
        onWebhookUrlChange={setWebhookUrl}
      />

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
              <Sparkles size={18} fill="currentColor" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 hidden sm:block">
              秀才<span className="text-brand-600">AI 工坊</span>
            </h1>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 block sm:hidden">
              秀才<span className="text-brand-600">AI</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
             {/* Model Display Badge (Static) */}
             <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg shadow-sm select-none">
                <Cpu size={14} className="text-brand-600" />
                <span className="text-xs font-semibold text-slate-600 tracking-wide">Gemini 3 Pro</span>
             </div>

             <div className="h-6 w-px bg-slate-200 mx-1"></div>

             <button 
               onClick={() => setShowSettings(true)}
               className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-brand-600 transition-colors"
               title="设置 Webhook"
             >
               <Settings size={20} />
             </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-5 space-y-6">
            <form onSubmit={handleGenerate} className="space-y-6">
              
              {/* Prompt Input */}
              <div className="space-y-2">
                <label htmlFor="prompt" className="block text-sm font-medium text-slate-700">
                  描述您的创意
                </label>
                <div className="relative">
                  <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={isGenerating}
                    placeholder="例如：一张女人坐在办公室的椅子上，商业摄影..."
                    rows={5}
                    className="w-full rounded-xl border-slate-200 bg-white p-4 text-sm shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:ring-brand-500 disabled:opacity-50 disabled:bg-slate-50 resize-none"
                    required
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-slate-400 pointer-events-none">
                    {prompt.length} 字符
                  </div>
                </div>
              </div>

              {/* Reference Images */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <ImageUploader 
                  images={refImages} 
                  onImagesChange={setRefImages} 
                  disabled={isGenerating} 
                />
              </div>

              {/* Style Selector */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all">
                <button
                  type="button"
                  onClick={() => setIsStylePanelOpen(!isStylePanelOpen)}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <Wand2 size={16} className={selectedStyle ? "text-brand-500" : "text-slate-400"} />
                    <span>风格优化</span>
                    {selectedStyle && (
                      <span className="ml-2 text-xs bg-brand-50 text-brand-600 px-2 py-0.5 rounded-full border border-brand-100">
                        {currentStyleLabel}
                      </span>
                    )}
                  </div>
                  {isStylePanelOpen ? <ChevronUp size={16} className="text-slate-400"/> : <ChevronDown size={16} className="text-slate-400"/>}
                </button>

                {isStylePanelOpen && (
                  <div className="p-4 pt-0 border-t border-slate-100 animate-in slide-in-from-top-2 duration-200">
                    <p className="text-xs text-slate-500 mb-3 mt-3">选择一种风格以优化生成效果（再次点击可取消）：</p>
                    <div className="grid grid-cols-2 gap-2">
                      {STYLES.map((style) => (
                        <button
                          key={style.id}
                          type="button"
                          disabled={isGenerating}
                          onClick={() => handleStyleToggle(style.id)}
                          className={`
                            relative px-3 py-2.5 rounded-lg border text-left transition-all duration-200 flex flex-col gap-0.5
                            ${selectedStyle === style.id 
                              ? 'border-brand-500 bg-brand-50 text-brand-900 shadow-sm ring-1 ring-brand-500' 
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'}
                          `}
                        >
                          <span className="text-xs font-bold">{style.label}</span>
                          <span className={`text-[10px] ${selectedStyle === style.id ? 'text-brand-600' : 'text-slate-400'}`}>
                            {style.desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Settings Group */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-6">
                
                {/* Aspect Ratio */}
                <AspectRatioSelector 
                  selected={aspect} 
                  onChange={setAspect} 
                  disabled={isGenerating} 
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Resolution */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-slate-700">分辨率</label>
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                      {RESOLUTIONS.map((res) => (
                        <button
                          key={res}
                          type="button"
                          disabled={isGenerating}
                          onClick={() => setResolution(res)}
                          className={`
                            flex-1 py-1.5 text-xs font-semibold rounded-md transition-all
                            ${resolution === res 
                              ? 'bg-white text-brand-600 shadow-sm' 
                              : 'text-slate-500 hover:text-slate-700'}
                          `}
                        >
                          {res}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Count */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-slate-700 flex justify-between">
                      <span>生成数量</span>
                      <span className="text-brand-600">{count}</span>
                    </label>
                    <input 
                      type="range" 
                      min="1" 
                      max={MAX_GEN_COUNT} 
                      value={count} 
                      onChange={(e) => setCount(Number(e.target.value))}
                      disabled={isGenerating}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 px-1">
                      <span>1</span>
                      <span>{MAX_GEN_COUNT}</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isGenerating || !prompt.trim()}
                className={`
                  w-full py-4 px-6 rounded-xl flex items-center justify-center gap-2 font-bold text-white shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0
                  ${isGenerating 
                    ? 'bg-slate-400 cursor-wait' 
                    : !prompt.trim() 
                      ? 'bg-slate-300 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 shadow-brand-500/30'}
                `}
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {count > 1 ? `正在生成 ${count} 张图片...` : "正在生成..."}
                  </>
                ) : (
                  <>
                    <Zap size={20} fill="currentColor" />
                    {count > 1 ? `生成 ${count} 张图片` : "开始生成"}
                  </>
                )}
              </button>

            </form>

             {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-start gap-3 text-sm animate-in fade-in slide-in-from-top-2">
                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">生成失败</p>
                  <p className="opacity-90 mt-1">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7">
            {results.length > 0 ? (
              <ResultGallery images={results} onClear={handleClearHistory} />
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <ImageIcon size={32} className="text-slate-300" />
                </div>
                <p className="font-medium text-slate-500">暂无生成记录</p>
                <p className="text-sm mt-1">请在左侧填写描述并点击“开始生成”</p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;