import { AspectRatio, Resolution } from './types';

// Default N8N Webhook URL (You can change this default or edit it in the UI)
export const DEFAULT_WEBHOOK_URL = ""; 

export const MODELS = [
  { id: 'gemini-3-pro-image-preview', label: 'Gemini 3 Pro' },
  { id: 'gemini-2.5-flash-image', label: 'Gemini 2.5 Flash' },
  { id: 'veo-2.0-generate-preview', label: 'Veo 2.0 (Video)' },
];

export const DEFAULT_MODEL = 'gemini-3-pro-image-preview';

export const ASPECT_RATIOS = [
  { value: AspectRatio.Square, label: "1:1", width: 24, height: 24 },
  { value: AspectRatio.Portrait916, label: "9:16", width: 14, height: 24 },
  { value: AspectRatio.Landscape169, label: "16:9", width: 24, height: 14 },
  { value: AspectRatio.Portrait34, label: "3:4", width: 18, height: 24 },
  { value: AspectRatio.Landscape43, label: "4:3", width: 24, height: 18 },
  { value: AspectRatio.Landscape32, label: "3:2", width: 24, height: 16 },
  { value: AspectRatio.Portrait23, label: "2:3", width: 16, height: 24 },
  { value: AspectRatio.Landscape54, label: "5:4", width: 24, height: 19 },
  { value: AspectRatio.Portrait45, label: "4:5", width: 19, height: 24 },
  { value: AspectRatio.Landscape219, label: "21:9", width: 24, height: 10 },
];

export const RESOLUTIONS = [
  Resolution.R1K,
  Resolution.R2K,
  Resolution.R4K,
];

export const STYLES = [
  { 
    id: 'natural', 
    label: '自然抓拍', 
    desc: '姿态生动，表情放松',
    prompt: 'natural lighting, relaxed posture, subtle expression, realistic texture, soft focus background, authentic photography' 
  },
  { 
    id: 'cinematic', 
    label: '电影质感', 
    desc: '光影戏剧，氛围感强',
    prompt: 'cinematic lighting, dramatic depth of field, movie still, color graded, atmospheric, storytelling composition' 
  },
  { 
    id: 'fashion', 
    label: '时尚大片', 
    desc: '高级构图，表现力强',
    prompt: 'studio lighting, professional photography, fashion editorial, sharp focus, elegant composition, high quality' 
  },
  { 
    id: 'daily', 
    label: '生活写实', 
    desc: '日常真实，亲和力',
    prompt: 'daily life capture, realistic lighting, casual atmosphere, high resolution, authentic details' 
  },
];

export const MAX_REF_IMAGES = 6;
export const MAX_GEN_COUNT = 4;
