/// <reference types="vite/client" />

declare module 'virtual:photo-sizes' {
  /** photo path -> real size, and the srcset of its smaller copies (empty while `npm run dev` is running) */
  const photos: Record<string, { w: number; h: number; set: string }>;
  export default photos;
}
