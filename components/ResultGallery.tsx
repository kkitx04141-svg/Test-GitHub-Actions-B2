import React, { useState } from 'react';
import { GeneratedImageDisplay } from '../types';
import { Download, Maximize2, X, Trash2 } from 'lucide-react';

interface Props {
  images: GeneratedImageDisplay[];
  onClear: () => void;
}

const ResultGallery: React.FC<Props> = ({ images, onClear }) => {
  const [selectedImage, setSelectedImage] = useState<GeneratedImageDisplay | null>(null);

  if (images.length === 0) return null;

  // Layout Logic:
  // If we have many images (history), strictly use grid
  const gridClass = 'grid-cols-2';

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center">
          生成结果
          <span className="ml-3 text-xs font-normal text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
            共 {images.length} 张
          </span>
        </h2>
        
        <button 
          onClick={onClear}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-500 transition-colors px-2 py-1 rounded-md hover:bg-red-50"
          title="清空所有历史记录"
        >
          <Trash2 size={14} />
          清空历史
        </button>
      </div>
      
      <div className={`grid gap-4 ${gridClass}`}>
        {images.map((img, index) => (
          <div key={img.id} className="group relative rounded-xl overflow-hidden shadow-sm bg-white border border-slate-100 aspect-square animate-in zoom-in-95 duration-300 fill-mode-backwards" style={{ animationDelay: `${index < 4 ? index * 100 : 0}ms` }}>
            <img 
              src={img.url} 
              alt="Generated" 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            
            {/* New Badge for recent images */}
            {index < 4 && (index === 0 || img.timestamp > Date.now() - 10000) && (
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-brand-500/90 text-white text-[10px] font-bold rounded-full shadow-sm backdrop-blur-sm z-10 pointer-events-none">
                NEW
              </div>
            )}
            
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 gap-2">
              <button 
                onClick={() => setSelectedImage(img)}
                className="p-3 bg-white/90 rounded-full hover:bg-white text-slate-800 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                title="全屏查看"
              >
                <Maximize2 size={20} />
              </button>
              <a 
                href={img.url} 
                download={`xiucai-gen-${img.id}.${img.isBase64 ? 'png' : 'jpg'}`}
                className="p-3 bg-brand-500/90 rounded-full hover:bg-brand-500 text-white shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 delay-75"
                title="下载"
              >
                <Download size={20} />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl max-h-[90vh] flex flex-col items-center">
            <button 
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white transition-colors"
            >
              <X size={32} />
            </button>
            
            <img 
              src={selectedImage.url} 
              alt="Full view" 
              className="max-w-full max-h-[85vh] object-contain rounded-sm shadow-2xl"
            />
            
            <div className="mt-4 flex gap-4">
               <a 
                href={selectedImage.url} 
                download={`xiucai-gen-${selectedImage.id}.${selectedImage.isBase64 ? 'png' : 'jpg'}`}
                className="flex items-center gap-2 px-6 py-2 bg-white text-black rounded-full font-medium hover:bg-brand-50 transition-colors"
              >
                <Download size={18} />
                下载原图
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultGallery;