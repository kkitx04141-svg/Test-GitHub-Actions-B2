import React from 'react';
import { AspectRatio } from '../types';
import { ASPECT_RATIOS } from '../constants';
import { Check } from 'lucide-react';

interface Props {
  selected: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
  disabled?: boolean;
}

const AspectRatioSelector: React.FC<Props> = ({ selected, onChange, disabled }) => {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-700">
        图片比例
      </label>
      {/* Updated grid: 3 columns on mobile, 5 columns on desktop/tablet for a perfect 2-row layout with 10 items */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {ASPECT_RATIOS.map((ratio) => {
          const isSelected = selected === ratio.value;
          return (
            <button
              key={ratio.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(ratio.value)}
              className={`
                group relative flex flex-col items-center justify-center p-2 rounded-lg border-2 transition-all duration-200
                ${isSelected 
                  ? 'border-brand-500 bg-brand-50 text-brand-700' 
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-500 hover:bg-slate-50'}
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <div 
                className={`border rounded-sm bg-current opacity-20 mb-2 transition-all`}
                style={{ 
                  width: `${ratio.width}px`, 
                  height: `${ratio.height}px`,
                  aspectRatio: ratio.value.replace(':', '/')
                }} 
              />
              <span className="text-[10px] font-semibold">{ratio.label}</span>
              
              {isSelected && (
                <div className="absolute -top-1.5 -right-1.5 bg-brand-500 text-white rounded-full p-0.5 shadow-sm">
                  <Check size={10} strokeWidth={4} />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AspectRatioSelector;