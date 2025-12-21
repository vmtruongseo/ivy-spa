// CSS module declarations for ESM-based type generation
// This file tells TypeScript/Node that .css imports return empty objects

declare module '*.css' {
    const content: Record<string, string>;
    export default content;
}

declare module 'react-image-crop/dist/ReactCrop.css' {
    const content: Record<string, never>;
    export default content;
}
