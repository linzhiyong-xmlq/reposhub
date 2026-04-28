'use client';

import React, { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from 'react';
import Tesseract from 'tesseract.js';
import { Tool } from '../../../lib/tools';
import s from './MediaTools.module.css';

interface Props {
    tool?: Tool;
}

type DownloadItem = {
    name: string;
    blob: Blob;
};

const UNSUPPORTED_SLUGS = new Set([
    'heic-converter',
    'background-remover-basic',
    'image-watermark-remover-basic',
    'convert-png-to-svg-basic',
    'gif-compressor',
    'animated-gif-maker-basic',
    'gif-frame-extractor',
    'video-to-gif-basic',
    'gif-to-mp4-basic',
    'panorama-stitcher-basic',
]);

function slugHas(slug: string, ...parts: string[]) {
    return parts.some((part) => slug.includes(part));
}

function formatBytes(bytes: number) {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const order = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / 1024 ** order).toFixed(order === 0 ? 0 : 2)} ${units[order]}`;
}

function downloadBlob(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
}

function readFileAsDataUrl(file: File) {
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

function loadImage(src: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Unable to load image.'));
        img.src = src;
    });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality = 0.92) {
    return new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) {
                reject(new Error('Unable to export image.'));
                return;
            }
            resolve(blob);
        }, mimeType, quality);
    });
}

function getOutputMimeType(slug: string, sourceType = 'image/png') {
    if (slugHas(slug, 'jpg', 'jpeg')) return 'image/jpeg';
    if (slugHas(slug, 'webp')) return 'image/webp';
    if (slugHas(slug, 'svg-to-png', 'favicon', 'icon', 'placeholder')) return 'image/png';
    if (sourceType === 'image/jpeg' || sourceType === 'image/webp' || sourceType === 'image/png') {
        return sourceType;
    }
    return 'image/png';
}

function getDownloadExtension(mimeType: string) {
    if (mimeType === 'image/jpeg') return 'jpg';
    if (mimeType === 'image/webp') return 'webp';
    return 'png';
}

function getSocialPreset(slug: string) {
    if (slugHas(slug, 'instagram-post')) return { width: 1080, height: 1080, label: 'Instagram Post' };
    if (slugHas(slug, 'youtube-thumbnail')) return { width: 1280, height: 720, label: 'YouTube Thumbnail' };
    if (slugHas(slug, 'twitter-header')) return { width: 1500, height: 500, label: 'Twitter Header' };
    if (slugHas(slug, 'facebook-cover')) return { width: 1640, height: 624, label: 'Facebook Cover' };
    if (slugHas(slug, 'linkedin-banner')) return { width: 1584, height: 396, label: 'LinkedIn Banner' };
    if (slugHas(slug, 'favicon')) return { width: 64, height: 64, label: 'Favicon' };
    if (slugHas(slug, 'app-icon')) return { width: 1024, height: 1024, label: 'App Icon' };
    if (slugHas(slug, 'thumbnail-maker')) return { width: 1280, height: 720, label: 'Thumbnail' };
    if (slugHas(slug, 'banner-maker')) return { width: 1600, height: 500, label: 'Banner' };
    if (slugHas(slug, 'social-media-image-resizer')) return { width: 1200, height: 628, label: 'Social Media' };
    return null;
}

function applyKernel(imageData: ImageData, kernel: number[], divisor: number) {
    const { width, height, data } = imageData;
    const output = new Uint8ClampedArray(data.length);
    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            let r = 0;
            let g = 0;
            let b = 0;
            let a = 0;
            let weight = 0;
            for (let ky = -1; ky <= 1; ky += 1) {
                for (let kx = -1; kx <= 1; kx += 1) {
                    const px = Math.min(width - 1, Math.max(0, x + kx));
                    const py = Math.min(height - 1, Math.max(0, y + ky));
                    const kernelWeight = kernel[(ky + 1) * 3 + (kx + 1)];
                    const index = (py * width + px) * 4;
                    r += data[index] * kernelWeight;
                    g += data[index + 1] * kernelWeight;
                    b += data[index + 2] * kernelWeight;
                    a += data[index + 3] * kernelWeight;
                    weight += kernelWeight;
                }
            }
            const outIndex = (y * width + x) * 4;
            const scale = divisor || weight || 1;
            output[outIndex] = Math.max(0, Math.min(255, r / scale));
            output[outIndex + 1] = Math.max(0, Math.min(255, g / scale));
            output[outIndex + 2] = Math.max(0, Math.min(255, b / scale));
            output[outIndex + 3] = Math.max(0, Math.min(255, a / scale));
        }
    }
    return new ImageData(output, width, height);
}

function pickPalette(ctx: CanvasRenderingContext2D, width: number, height: number, count: number) {
    const { data } = ctx.getImageData(0, 0, width, height);
    const buckets = new Map<string, number>();
    for (let i = 0; i < data.length; i += 16) {
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const key = `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
        buckets.set(key, (buckets.get(key) || 0) + 1);
    }
    return [...buckets.entries()].sort((a, b) => b[1] - a[1]).slice(0, count).map(([hex]) => hex);
}

function estimateAltText(colors: string[], width: number, height: number, fileName: string) {
    const orientation = width > height ? 'landscape' : width < height ? 'portrait' : 'square';
    return `Suggested alt text: "${orientation} image from ${fileName.replace(/\.[^.]+$/, '')} featuring dominant colors ${colors.slice(0, 3).join(', ')}."`;
}

export default function UnifiedImageTool({ tool }: Props) {
    const slug = tool?.slug || 'image-resizer';
    const toolTitle = tool?.name || 'Image Tool';
    const fileInputRef = useRef<HTMLInputElement>(null);

    const needsMultipleFiles = slugHas(slug, 'collage', 'merger');
    const isUnsupported = UNSUPPORTED_SLUGS.has(slug);
    const isBase64ToImage = slugHas(slug, 'base64-to-image');
    const isImageToBase64 = slugHas(slug, 'image-to-base64');
    const isOcr = slugHas(slug, 'ocr', 'screenshot-to-text');
    const isMetadata = slugHas(slug, 'metadata', 'exif');
    const isPaletteTool = slugHas(slug, 'palette', 'color-picker');
    const isWatermark = slugHas(slug, 'watermark-adder');
    const isCropper = slugHas(slug, 'cropper');
    const isRotator = slugHas(slug, 'rotator');
    const isFlipper = slugHas(slug, 'flipper');
    const isCollage = slugHas(slug, 'collage', 'merger');
    const isSplitter = slugHas(slug, 'splitter');
    const isFilter = slugHas(slug, 'grayscale', 'sepia', 'invert', 'brightness', 'contrast', 'saturation', 'hue', 'blur', 'pixelate', 'sharpener', 'denoiser');
    const isTextOverlay = slugHas(slug, 'meme', 'caption', 'text-to-image');
    const isGeneratedVisual = slugHas(slug, 'placeholder', 'gradient-generator', 'pattern-generator', 'text-to-image');
    const isResizePreset = Boolean(getSocialPreset(slug));
    const isAspectRatio = slugHas(slug, 'aspect-ratio-calculator');
    const isFileSizeEstimator = slugHas(slug, 'file-size-estimator');
    const isAltTextChecker = slugHas(slug, 'alt-text-checker');
    const isBorderAdder = slugHas(slug, 'border-adder');
    const isUpscaler = slugHas(slug, 'upscaler');
    const isDpiChanger = slugHas(slug, 'dpi-changer');
    const isSvgOptimizer = slugHas(slug, 'svg-optimizer');
    const isPromptGenerator = slugHas(slug, 'ai-image-prompt-generator');

    const [files, setFiles] = useState<File[]>([]);
    const [previewUrl, setPreviewUrl] = useState('');
    const [resultText, setResultText] = useState('');
    const [downloadItems, setDownloadItems] = useState<DownloadItem[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [rawInput, setRawInput] = useState('');
    const [textTop, setTextTop] = useState('TOP TEXT');
    const [textBottom, setTextBottom] = useState('BOTTOM TEXT');
    const [watermarkText, setWatermarkText] = useState('Sample Watermark');
    const [width, setWidth] = useState('800');
    const [height, setHeight] = useState('600');
    const [rotation, setRotation] = useState('90');
    const [quality, setQuality] = useState(0.92);
    const [rows, setRows] = useState('2');
    const [cols, setCols] = useState('2');
    const [borderSize, setBorderSize] = useState('24');
    const [dpi, setDpi] = useState('300');

    const preset = useMemo(() => getSocialPreset(slug), [slug]);

    useEffect(() => {
        if (preset) {
            setWidth(String(preset.width));
            setHeight(String(preset.height));
        }
    }, [preset]);

    useEffect(() => {
        return () => {
            if (previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const setPreviewFromBlob = (blob: Blob) => {
        if (previewUrl.startsWith('blob:')) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(URL.createObjectURL(blob));
    };

    const handleFileSelection = async (selectedFiles: FileList | null) => {
        if (!selectedFiles?.length) return;
        const nextFiles = Array.from(selectedFiles);
        setFiles(nextFiles);
        setDownloadItems([]);
        setResultText('');
        const firstPreview = await readFileAsDataUrl(nextFiles[0]);
        setPreviewUrl(firstPreview);
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        void handleFileSelection(event.target.files);
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        void handleFileSelection(event.dataTransfer.files);
    };

    const prepareGeneratedCanvas = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Number(width) || 800);
        canvas.height = Math.max(1, Number(height) || 600);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Unable to prepare canvas.');

        if (slugHas(slug, 'gradient-generator')) {
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            gradient.addColorStop(0, '#1D4ED8');
            gradient.addColorStop(1, '#F97316');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (slugHas(slug, 'pattern-generator')) {
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#38BDF8';
            for (let y = 0; y < canvas.height; y += 40) {
                for (let x = (y / 40) % 2 === 0 ? 0 : 20; x < canvas.width; x += 40) {
                    ctx.beginPath();
                    ctx.arc(x + 10, y + 10, 8, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        } else if (slugHas(slug, 'image-noise-generator')) {
            const imageData = ctx.createImageData(canvas.width, canvas.height);
            for (let i = 0; i < imageData.data.length; i += 4) {
                const value = Math.floor(Math.random() * 256);
                imageData.data[i] = value;
                imageData.data[i + 1] = value;
                imageData.data[i + 2] = value;
                imageData.data[i + 3] = 255;
            }
            ctx.putImageData(imageData, 0, 0);
        } else {
            ctx.fillStyle = '#E2E8F0';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#0F172A';
            ctx.font = `bold ${Math.max(24, Math.round(canvas.width / 12))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(rawInput.trim() || `${canvas.width} x ${canvas.height}`, canvas.width / 2, canvas.height / 2);
        }

        if (slugHas(slug, 'text-to-image')) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#111827';
            ctx.font = `600 ${Math.max(20, Math.round(canvas.width / 18))}px sans-serif`;
            const lines = (rawInput.trim() || 'Generated text image').split('\n');
            lines.slice(0, 8).forEach((line, index) => {
                ctx.fillText(line, canvas.width / 2, 80 + index * 48);
            });
        }

        return canvas;
    };

    const loadPrimaryCanvas = async () => {
        if (isGeneratedVisual && !files[0] && !isBase64ToImage) {
            return prepareGeneratedCanvas();
        }

        let src = '';
        if (isBase64ToImage) {
            src = rawInput.trim();
            if (!src.startsWith('data:image/')) {
                src = `data:image/png;base64,${src.replace(/\s+/g, '')}`;
            }
        } else if (files[0]) {
            src = await readFileAsDataUrl(files[0]);
        } else {
            throw new Error('Please upload an image file first.');
        }

        const img = await loadImage(src);
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Unable to prepare canvas.');
        ctx.drawImage(img, 0, 0);
        return canvas;
    };

    const runAnalysis = async () => {
        if (isPromptGenerator) {
            const topic = rawInput.trim() || 'your subject';
            setResultText([
                `Subject: ${topic}`,
                'Style: cinematic lighting, detailed composition, clean focal point',
                'Camera: 35mm lens, shallow depth of field',
                'Mood: high contrast, editorial color grading',
                'Negative prompt: blurry, distorted anatomy, cluttered background',
            ].join('\n'));
            return;
        }

        const canvas = await loadPrimaryCanvas();
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Unable to analyze image.');

        if (isImageToBase64) {
            const dataUrl = files[0] ? await readFileAsDataUrl(files[0]) : previewUrl;
            setResultText(dataUrl);
            return;
        }

        if (isOcr) {
            const dataUrl = canvas.toDataURL('image/png');
            const { data } = await Tesseract.recognize(dataUrl, 'eng');
            setResultText(data.text.trim() || 'No text detected.');
            return;
        }

        if (isMetadata || isPaletteTool || isAspectRatio || isFileSizeEstimator || isAltTextChecker) {
            const palette = pickPalette(ctx, canvas.width, canvas.height, 6);
            const file = files[0];
            const analysis: string[] = [
                `Dimensions: ${canvas.width} x ${canvas.height}px`,
                `Aspect ratio: ${(canvas.width / canvas.height).toFixed(3)}:1`,
            ];
            if (file) {
                analysis.push(`File name: ${file.name}`);
                analysis.push(`MIME type: ${file.type || 'unknown'}`);
                analysis.push(`File size: ${formatBytes(file.size)}`);
                analysis.push(`Last modified: ${new Date(file.lastModified).toLocaleString()}`);
            }
            if (isPaletteTool) {
                analysis.push(`Dominant colors: ${palette.join(', ')}`);
            }
            if (isMetadata) {
                analysis.push('EXIF note: browser-safe re-exports can strip embedded camera metadata, but this tool does not parse proprietary EXIF tags.');
            }
            if (isFileSizeEstimator) {
                const estimated = Math.round(canvas.width * canvas.height * 3 * quality * 0.18);
                analysis.push(`Estimated JPEG export size at ${Math.round(quality * 100)}% quality: ${formatBytes(estimated)}`);
            }
            if (isAltTextChecker) {
                analysis.push(estimateAltText(palette, canvas.width, canvas.height, file?.name || 'image'));
            }
            if (slugHas(slug, 'image-color-picker')) {
                const pixel = ctx.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data;
                analysis.push(`Center pixel: rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`);
            }
            setResultText(analysis.join('\n'));
        }
    };

    const runTransform = async () => {
        if (isUnsupported) {
            throw new Error('This tool needs a codec or model that is not available in the current browser-only stack.');
        }

        if (isSvgOptimizer) {
            if (!files[0]) throw new Error('Please upload an SVG file first.');
            const svgText = await files[0].text();
            const optimized = svgText
                .replace(/>\s+</g, '><')
                .replace(/\s{2,}/g, ' ')
                .replace(/<!--[\s\S]*?-->/g, '')
                .trim();
            const blob = new Blob([optimized], { type: 'image/svg+xml' });
            setDownloadItems([{ name: files[0].name.replace(/\.svg$/i, '') + '-optimized.svg', blob }]);
            setResultText(`Optimized SVG size: ${formatBytes(blob.size)}\nOriginal size: ${formatBytes(files[0].size)}`);
            return;
        }

        if (isCollage) {
            if (files.length < 2) throw new Error('Please upload at least two images.');
            const sourceUrls = await Promise.all(files.map((file) => readFileAsDataUrl(file)));
            const images = await Promise.all(sourceUrls.map((src) => loadImage(src)));
            const gridCols = Math.ceil(Math.sqrt(images.length));
            const gridRows = Math.ceil(images.length / gridCols);
            const cellWidth = Math.max(...images.map((img) => img.width));
            const cellHeight = Math.max(...images.map((img) => img.height));
            const canvas = document.createElement('canvas');
            canvas.width = cellWidth * gridCols;
            canvas.height = cellHeight * gridRows;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Unable to merge images.');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            images.forEach((img, index) => {
                const x = (index % gridCols) * cellWidth;
                const y = Math.floor(index / gridCols) * cellHeight;
                ctx.drawImage(img, x, y, cellWidth, cellHeight);
            });
            const blob = await canvasToBlob(canvas, 'image/png', quality);
            setPreviewFromBlob(blob);
            setDownloadItems([{ name: 'image-collage.png', blob }]);
            setResultText(`Merged ${files.length} images into a ${gridCols} x ${gridRows} collage.`);
            return;
        }

        if (isSplitter) {
            const canvas = await loadPrimaryCanvas();
            const splitRows = Math.max(1, Number(rows) || 2);
            const splitCols = Math.max(1, Number(cols) || 2);
            const tileWidth = Math.floor(canvas.width / splitCols);
            const tileHeight = Math.floor(canvas.height / splitRows);
            const items: DownloadItem[] = [];
            for (let row = 0; row < splitRows; row += 1) {
                for (let col = 0; col < splitCols; col += 1) {
                    const tile = document.createElement('canvas');
                    tile.width = tileWidth;
                    tile.height = tileHeight;
                    const tileCtx = tile.getContext('2d');
                    if (!tileCtx) continue;
                    tileCtx.drawImage(canvas, col * tileWidth, row * tileHeight, tileWidth, tileHeight, 0, 0, tileWidth, tileHeight);
                    const blob = await canvasToBlob(tile, 'image/png', quality);
                    items.push({ name: `split-r${row + 1}-c${col + 1}.png`, blob });
                }
            }
            if (items[0]) setPreviewFromBlob(items[0].blob);
            setDownloadItems(items);
            setResultText(`Split image into ${splitRows * splitCols} tiles.`);
            return;
        }

        const sourceCanvas = await loadPrimaryCanvas();
        const sourceCtx = sourceCanvas.getContext('2d');
        if (!sourceCtx) throw new Error('Unable to process image.');

        let workingCanvas = sourceCanvas;
        let ctx = sourceCtx;

        if (isCropper) {
            const nextWidth = Math.min(sourceCanvas.width, Math.max(1, Number(width) || sourceCanvas.width));
            const nextHeight = Math.min(sourceCanvas.height, Math.max(1, Number(height) || sourceCanvas.height));
            const cropX = Math.max(0, Math.floor((sourceCanvas.width - nextWidth) / 2));
            const cropY = Math.max(0, Math.floor((sourceCanvas.height - nextHeight) / 2));
            const cropped = document.createElement('canvas');
            cropped.width = nextWidth;
            cropped.height = nextHeight;
            const croppedCtx = cropped.getContext('2d');
            if (!croppedCtx) throw new Error('Unable to crop image.');
            croppedCtx.drawImage(sourceCanvas, cropX, cropY, nextWidth, nextHeight, 0, 0, nextWidth, nextHeight);
            workingCanvas = cropped;
            ctx = croppedCtx;
        }

        if (isRotator || isFlipper) {
            const degrees = isRotator ? Number(rotation) || 90 : 0;
            const radians = (degrees * Math.PI) / 180;
            const rotateCanvas = document.createElement('canvas');
            const swapSides = Math.abs(degrees) % 180 !== 0;
            rotateCanvas.width = swapSides ? workingCanvas.height : workingCanvas.width;
            rotateCanvas.height = swapSides ? workingCanvas.width : workingCanvas.height;
            const rotateCtx = rotateCanvas.getContext('2d');
            if (!rotateCtx) throw new Error('Unable to rotate image.');
            rotateCtx.translate(rotateCanvas.width / 2, rotateCanvas.height / 2);
            if (isFlipper) rotateCtx.scale(-1, 1);
            if (isRotator) rotateCtx.rotate(radians);
            rotateCtx.drawImage(workingCanvas, -workingCanvas.width / 2, -workingCanvas.height / 2);
            workingCanvas = rotateCanvas;
            ctx = rotateCtx;
        }

        if (isResizePreset || isUpscaler || isDpiChanger) {
            const targetWidth = Math.max(1, Number(width) || workingCanvas.width);
            const targetHeight = Math.max(1, Number(height) || workingCanvas.height);
            const resized = document.createElement('canvas');
            resized.width = targetWidth;
            resized.height = targetHeight;
            const resizedCtx = resized.getContext('2d');
            if (!resizedCtx) throw new Error('Unable to resize image.');
            if (isUpscaler) resizedCtx.imageSmoothingEnabled = false;
            resizedCtx.drawImage(workingCanvas, 0, 0, targetWidth, targetHeight);
            workingCanvas = resized;
            ctx = resizedCtx;
        }

        if (isFilter) {
            const filterParts: string[] = [];
            if (slugHas(slug, 'grayscale')) filterParts.push('grayscale(1)');
            if (slugHas(slug, 'sepia')) filterParts.push('sepia(1)');
            if (slugHas(slug, 'invert')) filterParts.push('invert(1)');
            if (slugHas(slug, 'brightness')) filterParts.push('brightness(1.2) contrast(1.1)');
            if (slugHas(slug, 'saturation')) filterParts.push('saturate(1.35)');
            if (slugHas(slug, 'hue')) filterParts.push('hue-rotate(40deg)');
            if (slugHas(slug, 'blur')) filterParts.push('blur(2px)');
            if (filterParts.length) {
                const filtered = document.createElement('canvas');
                filtered.width = workingCanvas.width;
                filtered.height = workingCanvas.height;
                const filteredCtx = filtered.getContext('2d');
                if (!filteredCtx) throw new Error('Unable to apply filter.');
                filteredCtx.filter = filterParts.join(' ');
                filteredCtx.drawImage(workingCanvas, 0, 0);
                workingCanvas = filtered;
                ctx = filteredCtx;
            }
            if (slugHas(slug, 'pixelate')) {
                const tmp = document.createElement('canvas');
                tmp.width = Math.max(1, Math.round(workingCanvas.width / 12));
                tmp.height = Math.max(1, Math.round(workingCanvas.height / 12));
                const tmpCtx = tmp.getContext('2d');
                if (!tmpCtx) throw new Error('Unable to pixelate image.');
                tmpCtx.drawImage(workingCanvas, 0, 0, tmp.width, tmp.height);
                const pixelated = document.createElement('canvas');
                pixelated.width = workingCanvas.width;
                pixelated.height = workingCanvas.height;
                const pixelatedCtx = pixelated.getContext('2d');
                if (!pixelatedCtx) throw new Error('Unable to pixelate image.');
                pixelatedCtx.imageSmoothingEnabled = false;
                pixelatedCtx.drawImage(tmp, 0, 0, tmp.width, tmp.height, 0, 0, pixelated.width, pixelated.height);
                workingCanvas = pixelated;
                ctx = pixelatedCtx;
            }
            if (slugHas(slug, 'sharpener') || slugHas(slug, 'denoiser')) {
                const imageData = ctx.getImageData(0, 0, workingCanvas.width, workingCanvas.height);
                const kernel = slugHas(slug, 'sharpener') ? [0, -1, 0, -1, 5, -1, 0, -1, 0] : [1, 1, 1, 1, 2, 1, 1, 1, 1];
                ctx.putImageData(applyKernel(imageData, kernel, slugHas(slug, 'denoiser') ? 10 : 1), 0, 0);
            }
        }

        if (isBorderAdder) {
            const padding = Math.max(1, Number(borderSize) || 24);
            const bordered = document.createElement('canvas');
            bordered.width = workingCanvas.width + padding * 2;
            bordered.height = workingCanvas.height + padding * 2;
            const borderedCtx = bordered.getContext('2d');
            if (!borderedCtx) throw new Error('Unable to add border.');
            borderedCtx.fillStyle = '#FFFFFF';
            borderedCtx.fillRect(0, 0, bordered.width, bordered.height);
            borderedCtx.drawImage(workingCanvas, padding, padding);
            workingCanvas = bordered;
            ctx = borderedCtx;
        }

        if (slugHas(slug, 'round-corners')) {
            const rounded = document.createElement('canvas');
            rounded.width = workingCanvas.width;
            rounded.height = workingCanvas.height;
            const roundedCtx = rounded.getContext('2d');
            if (!roundedCtx) throw new Error('Unable to round corners.');
            const radius = Math.min(48, Math.round(Math.min(rounded.width, rounded.height) * 0.12));
            roundedCtx.beginPath();
            roundedCtx.moveTo(radius, 0);
            roundedCtx.lineTo(rounded.width - radius, 0);
            roundedCtx.quadraticCurveTo(rounded.width, 0, rounded.width, radius);
            roundedCtx.lineTo(rounded.width, rounded.height - radius);
            roundedCtx.quadraticCurveTo(rounded.width, rounded.height, rounded.width - radius, rounded.height);
            roundedCtx.lineTo(radius, rounded.height);
            roundedCtx.quadraticCurveTo(0, rounded.height, 0, rounded.height - radius);
            roundedCtx.lineTo(0, radius);
            roundedCtx.quadraticCurveTo(0, 0, radius, 0);
            roundedCtx.closePath();
            roundedCtx.clip();
            roundedCtx.drawImage(workingCanvas, 0, 0);
            workingCanvas = rounded;
            ctx = roundedCtx;
        }

        if (isWatermark || isTextOverlay) {
            ctx.fillStyle = 'rgba(255,255,255,0.92)';
            ctx.strokeStyle = 'rgba(0,0,0,0.65)';
            ctx.lineWidth = 4;
            if (slugHas(slug, 'meme', 'caption')) {
                ctx.textAlign = 'center';
                ctx.font = `700 ${Math.max(24, Math.round(workingCanvas.width / 12))}px sans-serif`;
                ctx.strokeText(textTop, workingCanvas.width / 2, 48);
                ctx.fillText(textTop, workingCanvas.width / 2, 48);
                if (textBottom.trim()) {
                    ctx.strokeText(textBottom, workingCanvas.width / 2, workingCanvas.height - 24);
                    ctx.fillText(textBottom, workingCanvas.width / 2, workingCanvas.height - 24);
                }
            } else {
                ctx.textAlign = 'right';
                ctx.font = `600 ${Math.max(18, Math.round(workingCanvas.width / 22))}px sans-serif`;
                ctx.fillText(watermarkText, workingCanvas.width - 24, workingCanvas.height - 24);
            }
        }

        const mimeType = getOutputMimeType(slug, files[0]?.type);
        const blob = await canvasToBlob(workingCanvas, mimeType, quality);
        setPreviewFromBlob(blob);
        setDownloadItems([{ name: `${slug}.${getDownloadExtension(mimeType)}`, blob }]);

        const notes: string[] = [];
        if (preset) notes.push(`Applied ${preset.label} preset (${preset.width} x ${preset.height}).`);
        if (isDpiChanger) notes.push(`Rendered export sized for ${dpi} DPI. Browser downloads do not embed guaranteed print-DPI metadata.`);
        if (slugHas(slug, 'exif-remover')) notes.push('Re-encoded image generated without carrying over original metadata blocks.');
        setResultText(notes.join('\n') || 'Image processed locally in your browser.');
    };

    const process = async () => {
        setIsProcessing(true);
        setResultText('');
        setDownloadItems([]);
        try {
            if (isPromptGenerator) {
                await runAnalysis();
            } else if (isImageToBase64 || isOcr || isMetadata || isPaletteTool || isAspectRatio || isFileSizeEstimator || isAltTextChecker) {
                await runAnalysis();
            } else if (isBase64ToImage && !rawInput.trim()) {
                throw new Error('Paste a base64 image string first.');
            } else {
                await runTransform();
            }
        } catch (error) {
            setResultText((error as Error).message);
        } finally {
            setIsProcessing(false);
        }
    };

    const canProcess = isPromptGenerator || isBase64ToImage || isGeneratedVisual ? Boolean(rawInput.trim() || files.length) : files.length > 0 || isCollage;

    return (
        <div className={s.wrapper}>
            <div className={s.panel}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                        {isUnsupported
                            ? `${toolTitle} currently needs a codec or model that is not available in this browser-only stack.`
                            : `All ${toolTitle} processing runs locally in the browser. Uploaded files are not sent to a server.`}
                    </div>

                    {!isBase64ToImage && !isGeneratedVisual && !isPromptGenerator && (
                        <div className={s.dropzone} onDragOver={(event) => event.preventDefault()} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()}>
                            <input ref={fileInputRef} type="file" accept="image/*,.svg" multiple={needsMultipleFiles} onChange={handleChange} style={{ display: 'none' }} />
                            <div className={s.dropText}>{needsMultipleFiles ? 'Click or drop multiple images here' : 'Click or drop an image here'}</div>
                            <div className={s.dropSubtext}>{files.length ? `${files.length} file(s) loaded` : 'PNG, JPG, WEBP and SVG are supported'}</div>
                        </div>
                    )}

                    {(isBase64ToImage || isGeneratedVisual || isPromptGenerator) && (
                        <textarea
                            className={s.input}
                            value={rawInput}
                            onChange={(event) => setRawInput(event.target.value)}
                            placeholder={isBase64ToImage ? 'Paste a data:image/... base64 string or raw base64 payload' : isPromptGenerator ? 'Describe the image you want prompts for' : 'Enter placeholder text, gradient label, or the text you want drawn into the image'}
                            style={{ minHeight: '140px', resize: 'vertical' }}
                        />
                    )}

                    {(previewUrl || downloadItems[0]) && (
                        <div className={s.previewImageWrapper}>
                            <img src={previewUrl} alt={`${toolTitle} preview`} className={s.previewImage} />
                        </div>
                    )}

                    <div className={s.optionsGrid}>
                        {(isCropper || isResizePreset || isGeneratedVisual || isUpscaler || isDpiChanger) && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Width</label>
                                    <input className={s.input} value={width} onChange={(event) => setWidth(event.target.value)} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Height</label>
                                    <input className={s.input} value={height} onChange={(event) => setHeight(event.target.value)} />
                                </div>
                            </>
                        )}

                        {isRotator && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Rotation</label>
                                <select className={s.select} value={rotation} onChange={(event) => setRotation(event.target.value)}>
                                    <option value="90">90°</option>
                                    <option value="180">180°</option>
                                    <option value="270">270°</option>
                                </select>
                            </div>
                        )}

                        {isSplitter && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Rows</label>
                                    <input className={s.input} value={rows} onChange={(event) => setRows(event.target.value)} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Columns</label>
                                    <input className={s.input} value={cols} onChange={(event) => setCols(event.target.value)} />
                                </div>
                            </>
                        )}

                        {(isTextOverlay || isWatermark) && (
                            <>
                                {isTextOverlay && (
                                    <>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Top Text</label>
                                            <input className={s.input} value={textTop} onChange={(event) => setTextTop(event.target.value)} />
                                        </div>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Bottom Text</label>
                                            <input className={s.input} value={textBottom} onChange={(event) => setTextBottom(event.target.value)} />
                                        </div>
                                    </>
                                )}
                                {isWatermark && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Watermark Text</label>
                                        <input className={s.input} value={watermarkText} onChange={(event) => setWatermarkText(event.target.value)} />
                                    </div>
                                )}
                            </>
                        )}

                        {isBorderAdder && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Border Size</label>
                                <input className={s.input} value={borderSize} onChange={(event) => setBorderSize(event.target.value)} />
                            </div>
                        )}

                        {(isFilter || slugHas(slug, 'compress', 'convert')) && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Quality</label>
                                <input type="range" min="0.3" max="1" step="0.05" value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
                            </div>
                        )}

                        {isDpiChanger && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Target DPI</label>
                                <input className={s.input} value={dpi} onChange={(event) => setDpi(event.target.value)} />
                            </div>
                        )}
                    </div>

                    <div className={s.actionRow}>
                        <div className={s.statsText}>{files[0] ? `Source: ${files[0].name} (${formatBytes(files[0].size)})` : 'No source file loaded'}</div>
                        <div className={s.btnGroup}>
                            <button
                                className={s.btnSecondary}
                                onClick={() => {
                                    setFiles([]);
                                    setPreviewUrl('');
                                    setDownloadItems([]);
                                    setResultText('');
                                    setRawInput('');
                                }}
                            >
                                Reset
                            </button>
                            <button className={s.btnPrimary} onClick={() => void process()} disabled={isProcessing || !canProcess}>
                                {isProcessing ? 'Processing...' : `Run ${toolTitle}`}
                            </button>
                        </div>
                    </div>

                    {resultText && <textarea className={s.input} value={resultText} readOnly style={{ minHeight: '140px', resize: 'vertical' }} />}

                    {downloadItems.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                            {downloadItems.map((item) => (
                                <button key={item.name} className={s.btnPrimary} onClick={() => downloadBlob(item.blob, item.name)}>
                                    Download {item.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
