
export enum AspectRatio {
  Square = "1:1",
  Portrait916 = "9:16",
  Landscape169 = "16:9",
  Portrait34 = "3:4",
  Landscape43 = "4:3",
  Landscape32 = "3:2",
  Portrait23 = "2:3",
  Landscape54 = "5:4",
  Portrait45 = "4:5",
  Landscape219 = "21:9",
}

export enum Resolution {
  R1K = "1K",
  R2K = "2K",
  R4K = "4K",
}

export interface GenSettings {
  prompt: string;
  aspect: AspectRatio;
  sizePreset: Resolution;
  count: number;
  model: string;
  referenceImages: File[];
}

export interface WebhookResponseBase64Item {
  mimeType: string;
  dataBase64: string;
}

export interface WebhookResponse {
  // Format A: Array of URLs
  // Format B: Array of Base64 Objects
  images?: string[] | WebhookResponseBase64Item[];
  error?: string;
  message?: string;
}

export interface GeneratedImageDisplay {
  id: string;
  url: string;
  isBase64: boolean;
  timestamp: number;
}