import { useState, useRef } from 'react';
import { Camera, Upload, X, Image as ImageIcon } from 'lucide-react';
import Button from './Button';
import { cn } from '../../lib/utils';

export default function CameraUpload({ onUpload, maxFiles = 10, className, disabled = false, autoUpload = false }) {
  const [previews, setPreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const cameraRef = useRef(null);

  const uploadFiles = async (files) => {
    if (!files.length || !onUpload || disabled || uploading) return;
    if (autoUpload) {
      setUploading(true);
      try {
        await onUpload(files);
      } finally {
        setUploading(false);
      }
      return;
    }
    const newPreviews = files.slice(0, maxFiles - previews.length).map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const handleFiles = (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    uploadFiles(files.slice(0, maxFiles));
  };

  const removePreview = (index) => {
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const submit = () => {
    if (previews.length && onUpload && !disabled) {
      onUpload(previews.map((p) => p.file));
      previews.forEach((p) => URL.revokeObjectURL(p.url));
      setPreviews([]);
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex flex-wrap gap-2">
        {!uploading && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => cameraRef.current?.click()}
          >
            <Camera className="h-4 w-4" />
            Camera
          </Button>
        )}
        {/* <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => fileRef.current?.click()}
        >
          <Upload className="h-4 w-4" />
          Gallery
        </Button> */}
        {previews.length > 0 && !autoUpload && (
          <Button type="button" size="sm" onClick={submit} disabled={disabled || uploading}>
            Upload {previews.length} file(s)
          </Button>
        )}
     
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {previews.length > 0 ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {previews.map((p, i) => (
            <div key={i} className="relative aspect-square overflow-hidden rounded-lg">
              <img src={p.url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePreview(i)}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      ) : !autoUpload ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-8 dark:border-gray-600">
          <ImageIcon className="mb-2 h-10 w-10 text-gray-400" />
          <p className="text-sm text-gray-500">Take photos or upload from gallery</p>
        </div>
      ) : null}
    </div>
  );
}

export function ImageViewer({ images = [], onClose }) {
  const [index, setIndex] = useState(0);
  if (!images.length) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={onClose}>
      <div className="relative max-h-full max-w-full" onClick={(e) => e.stopPropagation()}>
        <img src={images[index]?.url || images[index]} alt="" className="max-h-[80vh] rounded-lg" />
        {images.length > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className={cn(
                  'h-2 w-2 rounded-full',
                  i === index ? 'bg-white' : 'bg-white/40'
                )}
              />
            ))}
          </div>
        )}
        <button
          onClick={onClose}
          className="absolute -right-2 -top-2 rounded-full bg-white p-2 text-black shadow-lg"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
