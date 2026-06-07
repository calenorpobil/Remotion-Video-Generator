/**
 * ImageUploader Component
 * 
 * Handles drag-and-drop image upload with validation
 */

import React, { useState, useCallback, useRef } from 'react';
import { VALIDATION, ImagePreview } from './types';

interface ImageUploaderProps {
  images: File[];
  onImagesChange: (images: File[]) => void;
  error?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onImagesChange,
  error,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [previews, setPreviews] = useState<ImagePreview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { minCount, maxCount, maxSizeMB, allowedTypes } = VALIDATION.images;

  // Validate a single file
  const validateFile = (file: File): string | null => {
    if (!allowedTypes.includes(file.type)) {
      return `Formato no válido: ${file.name}. Se permiten: JPG, PNG, GIF, WEBP`;
    }

    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > maxSizeMB) {
      return `Archivo demasiado grande: ${file.name} (${sizeMB.toFixed(1)}MB). Máximo: ${maxSizeMB}MB`;
    }

    return null;
  };

  // Process added files
  const processFiles = useCallback((files: File[]) => {
    const errors: string[] = [];
    const validFiles: File[] = [];

    // Check if adding these files would exceed the limit
    const totalFiles = images.length + files.length;
    if (totalFiles > maxCount) {
      errors.push(`Solo se permiten máximo ${maxCount} imágenes`);
      // Only take as many as we can
      const remaining = maxCount - images.length;
      if (remaining > 0) {
        files = files.slice(0, remaining);
      } else {
        return { files: [], errors: ['Se ha alcanzado el límite de imágenes'] };
      }
    }

    for (const file of files) {
      const validationError = validateFile(file);
      if (validationError) {
        errors.push(validationError);
      } else {
        validFiles.push(file);
      }
    }

    return { files: validFiles, errors };
  }, [images.length, maxCount, maxSizeMB, allowedTypes]);

  // Create preview URL for an image
  const createPreview = (file: File): ImagePreview => ({
    file,
    previewUrl: URL.createObjectURL(file),
    id: `${file.name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  });

  // Handle drag start
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  // Handle drag leave
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  // Handle drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files).filter(file =>
      file.type.startsWith('image/')
    );

    if (files.length === 0) {
      return;
    }

    const { files: validFiles, errors } = processFiles(files);

    if (validFiles.length > 0) {
      const newPreviews = validFiles.map(createPreview);
      setPreviews(prev => [...prev, ...newPreviews]);
      onImagesChange([...images, ...validFiles]);
    }

    if (errors.length > 0) {
      alert(errors.join('\n'));
    }
  }, [processFiles, images, onImagesChange]);

  // Handle file input change
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];

    if (files.length === 0) {
      return;
    }

    const { files: validFiles, errors } = processFiles(files);

    if (validFiles.length > 0) {
      const newPreviews = validFiles.map(createPreview);
      setPreviews(prev => [...prev, ...newPreviews]);
      onImagesChange([...images, ...validFiles]);
    }

    if (errors.length > 0) {
      alert(errors.join('\n'));
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [processFiles, images, onImagesChange]);

  // Remove an image
  const removeImage = useCallback((id: string) => {
    const previewToRemove = previews.find(p => p.id === id);
    if (previewToRemove) {
      URL.revokeObjectURL(previewToRemove.previewUrl);
    }

    setPreviews(prev => prev.filter(p => p.id !== id));
    onImagesChange(images.filter((_, index) => {
      const preview = previews[index];
      return preview && preview.id !== id;
    }));
  }, [images, previews, onImagesChange]);

  // Clean up previews on unmount
  React.useEffect(() => {
    return () => {
      previews.forEach(preview => {
        URL.revokeObjectURL(preview.previewUrl);
      });
    };
  }, []);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="image-uploader">
      <label className="image-uploader__label">
        Imágenes (mínimo {minCount}, máximo {maxCount})
      </label>

      <div
        className={`image-uploader__dropzone ${isDragging ? 'image-uploader__dropzone--dragging' : ''} ${error ? 'image-uploader__dropzone--error' : ''}`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label="Zona para arrastrar imágenes o hacer clic para seleccionar"
      >
        <div className="image-uploader__icon">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        </div>
        <p className="image-uploader__text">
          Arrastra imágenes aquí o haz clic para seleccionar
        </p>
        <p className="image-uploader__hint">
          Formatos: JPG, PNG, GIF, WEBP (máx. {maxSizeMB}MB cada una)
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept={allowedTypes.join(',')}
          multiple
          onChange={handleFileSelect}
          style={{ display: 'none' }}
          aria-hidden="true"
        />
      </div>

      {images.length > 0 && (
        <div className="image-uploader__previews">
          <p className="image-uploader__count">
            {images.length} imagen{images.length !== 1 ? 'es' : ''} seleccionada{images.length !== 1 ? 's' : ''}
            {images.length >= maxCount && ` (límite alcanzado)`}
          </p>
          <div className="image-uploader__grid">
            {previews.map((preview, index) => (
              <div key={preview.id} className="image-uploader__preview">
                <img
                  src={preview.previewUrl}
                  alt={`Vista previa ${index + 1}`}
                  className="image-uploader__preview-image"
                />
                <button
                  type="button"
                  className="image-uploader__remove"
                  onClick={() => removeImage(preview.id)}
                  aria-label={`Eliminar imagen ${index + 1}`}
                  title="Eliminar imagen"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
                <span className="image-uploader__preview-name" title={preview.file.name}>
                  {preview.file.name.length > 20
                    ? `${preview.file.name.substring(0, 17)}...`
                    : preview.file.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <p className="image-uploader__error">{error}</p>}
    </div>
  );
};