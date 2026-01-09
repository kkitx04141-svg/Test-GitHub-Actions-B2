import React, { useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { MAX_REF_IMAGES } from '../constants';

interface Props {
  images: File[];
  onImagesChange: (files: File[]) => void;
  disabled?: boolean;
}

const ImageUploader: React.FC<Props> = ({ images, onImagesChange, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      const combinedFiles = [...images, ...newFiles].slice(0, MAX_REF_IMAGES);
      onImagesChange(combinedFiles);
    }
    // Reset input so same file can be selected again if needed (after delete)
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onImagesChange(newImages);
  };

  const triggerUpload = () => {
    if (!disabled && images.length < MAX_REF_IMAGES) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <label className="block text-sm font-medium text-slate-700">
          参考图像 <span className="text-slate-400 font-normal">（可选，最多 {MAX_REF_IMAGES} 张）</span>
        </label>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
          {images.length} / {MAX_REF_IMAGES}
        </span>
      </div>

      {/* Changed grid layout: grid-cols-2 (mobile) to grid-cols-3 (desktop) for larger thumbnails */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {/* Preview Slots */}
        {images.map((file, idx) => (
          <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-slate-200 bg-white shadow-sm">
            <img 
              src={URL.createObjectURL(file)} 
              alt="preview" 
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute top-2 right-2 bg-black/50 hover:bg-red-500 text-white p-1.5 rounded-full transition-colors backdrop-blur-sm"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {/* Upload Button */}
        {images.length < MAX_REF_IMAGES && (
          <button
            type="button"
            onClick={triggerUpload}
            disabled={disabled}
            className={`
              aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center transition-all duration-200
              ${disabled 
                ? 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-50' 
                : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-brand-400 text-slate-400 hover:text-brand-500 cursor-pointer'}
            `}
          >
            <Upload size={24} className="mb-2" />
            <span className="text-xs font-medium">点击上传</span>
          </button>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        multiple
        accept="image/png, image/jpeg, image/jpg, image/webp"
      />
    </div>
  );
};

export default ImageUploader;