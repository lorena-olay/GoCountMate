'use client';

import { useId, useRef } from 'react';
import Image from 'next/image';
import { Camera, ImageUp, RefreshCw } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES, formatBytes } from '@/lib/image';

export interface ImageUploaderProps {
  previewUrl: string | null;
  fileName: string | null;
  error: string | null;
  onFileSelected: (file: File) => void;
}

/**
 * Captura o subida de la foto.
 *
 * En movil, capture="environment" abre directamente la camara trasera; en
 * escritorio el mismo input se comporta como un selector de archivos.
 */
export function ImageUploader({
  previewUrl,
  fileName,
  error,
  onFileSelected,
}: ImageUploaderProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraId = useId();
  const galleryId = useId();

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    // Permite volver a elegir el mismo archivo despues de un error.
    event.target.value = '';
  }

  return (
    <div className="space-y-4">
      {error ? <Alert tone="danger">{error}</Alert> : null}

      {previewUrl ? (
        <figure className="overflow-hidden rounded-2xl border border-brand-200 bg-brand-50">
          <div className="relative aspect-4/3 w-full">
            <Image
              src={previewUrl}
              alt={`Vista previa de la foto seleccionada${fileName ? `: ${fileName}` : ''}`}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-contain"
            />
          </div>
          {fileName ? (
            <figcaption className="truncate border-t border-brand-200 bg-white px-4 py-2 text-sm text-brand-600">
              {fileName}
            </figcaption>
          ) : null}
        </figure>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-brand-300 bg-surface px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand-100">
            <Camera aria-hidden="true" className="size-6 text-brand-600" />
          </span>
          <p className="mt-4 font-semibold text-brand-900">Anade una foto del producto</p>
          <p className="mt-1 max-w-sm text-sm text-brand-600">
            Enfoca la estanteria de forma que se vean todas las unidades. Formatos JPG, PNG, WEBP o
            HEIC, hasta {formatBytes(MAX_IMAGE_SIZE_BYTES)}.
          </p>
        </div>
      )}

      {/* Los inputs quedan ocultos: los disparan los botones, que son mas grandes. */}
      <label htmlFor={cameraId} className="sr-only">
        Hacer una foto con la camara
      </label>
      <input
        ref={cameraInputRef}
        id={cameraId}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={handleChange}
      />

      <label htmlFor={galleryId} className="sr-only">
        Subir una imagen desde el dispositivo
      </label>
      <input
        ref={galleryInputRef}
        id={galleryId}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        className="sr-only"
        onChange={handleChange}
      />

      <div className="grid gap-2 sm:grid-cols-2">
        <Button size="lg" onClick={() => cameraInputRef.current?.click()}>
          {previewUrl ? (
            <RefreshCw aria-hidden="true" className="size-5" />
          ) : (
            <Camera aria-hidden="true" className="size-5" />
          )}
          {previewUrl ? 'Repetir foto' : 'Abrir camara'}
        </Button>

        <Button size="lg" variant="secondary" onClick={() => galleryInputRef.current?.click()}>
          <ImageUp aria-hidden="true" className="size-5" />
          {previewUrl ? 'Elegir otra imagen' : 'Subir imagen'}
        </Button>
      </div>
    </div>
  );
}
