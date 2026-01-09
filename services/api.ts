import { GenSettings, GeneratedImageDisplay, WebhookResponse } from '../types';

const generateId = () => Math.random().toString(36).substring(2, 15);

// Helper: Convert Base64 string to Blob to save memory and improve performance
const base64ToBlob = (base64Data: string, contentType: string = 'image/png'): Blob => {
  const byteCharacters = atob(base64Data);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: contentType });
};

export const generateImages = async (settings: GenSettings, webhookUrl: string): Promise<GeneratedImageDisplay[]> => {
  if (!webhookUrl) {
    throw new Error("请在设置中配置 Webhook URL");
  }

  try {
    const formData = new FormData();
    
    // Basic Fields
    formData.append('prompt', settings.prompt);
    formData.append('aspectRatio', settings.aspect);
    formData.append('resolution', settings.sizePreset);
    formData.append('count', settings.count.toString());
    formData.append('model', settings.model); 

    // Binary Files
    settings.referenceImages.forEach((file) => {
      formData.append('files', file); 
    });

    const response = await fetch(webhookUrl, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Webhook 请求失败: ${response.status} ${response.statusText}`);
    }

    const json: WebhookResponse = await response.json();

    if (json.error) {
      throw new Error(json.message || json.error);
    }

    const rawImages = json.images || [];

    if (rawImages.length === 0) {
      throw new Error("Webhook 未返回任何图片数据");
    }
    
    return rawImages.map((img: string | any) => {
      let url = '';
      let isBase64 = false;

      // Handle response formats (URL string or Base64 object)
      if (typeof img === 'string') {
        if (img.startsWith('data:')) {
          // It's a raw base64 string "data:image/png;base64,..."
          // Split to get mime and data
          const [header, data] = img.split(',');
          const mime = header.match(/:(.*?);/)?.[1] || 'image/png';
          const blob = base64ToBlob(data, mime);
          url = URL.createObjectURL(blob);
          isBase64 = true; // Still mark as Base64 source for download naming logic
        } else {
          // Standard URL
          url = img;
          isBase64 = false;
        }
      } else {
        if (img.mimeType && img.dataBase64) {
           // It's an object { mimeType: "...", dataBase64: "..." }
           const blob = base64ToBlob(img.dataBase64, img.mimeType);
           url = URL.createObjectURL(blob);
           isBase64 = true;
        } else {
           console.warn("Unknown image format", img);
        }
      }

      return {
        id: generateId(),
        url,
        isBase64,
        timestamp: Date.now()
      };
    });

  } catch (error: any) {
    console.error("[Xiucai API] Generation failed:", error);
    throw new Error(error.message || "生成请求失败，请检查网络或 Webhook 配置。");
  }
};