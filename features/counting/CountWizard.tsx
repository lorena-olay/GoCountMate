'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { createCountAction } from '@/features/inventory/actions';
import { STORAGE_BUCKET } from '@/lib/constants';
import { clampCount } from '@/lib/counting';
import { toErrorMessage } from '@/lib/forms';
import { buildImagePath, validateImageFile } from '@/lib/image';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { parseDetectionResult, type DetectionResult } from '@/services/detection';
import type { Product } from '@/types';
import { ImageUploader } from './ImageUploader';
import { StepIndicator } from './StepIndicator';
import { StepProcessing } from './StepProcessing';
import { StepProduct } from './StepProduct';
import { StepReview } from './StepReview';
import { StepSuccess } from './StepSuccess';

const STEPS = ['Producto', 'Foto', 'Analisis', 'Revision', 'Listo'] as const;

type Step = 0 | 1 | 2 | 3 | 4;

export interface CountWizardProps {
  userId: string;
  products: Product[];
}

interface SavedCount {
  id: string;
  createdAt: string;
  confirmedCount: number;
}

export function CountWizard({ userId, products }: CountWizardProps) {
  const router = useRouter();

  const [step, setStep] = useState<Step>(0);
  const [product, setProduct] = useState<Product | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const [detection, setDetection] = useState<DetectionResult | null>(null);
  const [confirmedCount, setConfirmedCount] = useState(0);
  const [notes, setNotes] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState<SavedCount | null>(null);

  // Los object URL ocupan memoria hasta que se revocan explicitamente.
  const previewUrlRef = useRef<string | null>(null);
  useEffect(() => {
    previewUrlRef.current = previewUrl;
  }, [previewUrl]);
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  function handleSelectProduct(selected: Product) {
    setProduct(selected);
    setError(null);
  }

  function handleFileSelected(selected: File) {
    const validation = validateImageFile(selected);

    if (!validation.ok) {
      setImageError(validation.error);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);

    setImageError(null);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    // La imagen anterior ya no vale: hay que volver a subir y analizar.
    setImagePath(null);
    setDetection(null);
  }

  /** Sube la foto (si hace falta) y pide la estimacion. */
  async function runDetection(targetFile: File, existingPath: string | null) {
    setStep(2);
    setError(null);

    try {
      let path = existingPath;

      if (!path) {
        const supabase = createBrowserSupabaseClient();
        path = buildImagePath(userId, targetFile.type, crypto.randomUUID());

        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, targetFile, { contentType: targetFile.type, upsert: false });

        if (uploadError) {
          throw new Error(
            `No hemos podido subir la foto: ${uploadError.message}. Comprueba tu conexion e intentalo otra vez.`,
          );
        }

        setImagePath(path);
      }

      const response = await fetch('/api/detect', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ imageUrl: path, productId: product?.id }),
        // Si el servidor no responde en este margen, se aborta y se ofrece
        // reintentar, en lugar de dejar el paso de analisis colgado.
        signal: AbortSignal.timeout(30_000),
      });

      const payload: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof payload === 'object' && payload !== null && 'error' in payload
            ? String((payload as { error: unknown }).error)
            : 'El analisis ha fallado.';
        throw new Error(message);
      }

      // Nada de casts: si la respuesta no cumple el contrato, error explicito.
      const result = parseDetectionResult(payload);
      if (!result) {
        throw new Error('El analisis devolvio un resultado invalido. Vuelve a intentarlo.');
      }

      setDetection(result);
      setConfirmedCount(clampCount(result.estimatedCount));
      setStep(3);
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'TimeoutError') {
        setError('El analisis ha tardado demasiado. Comprueba tu conexion y vuelve a intentarlo.');
      } else {
        setError(toErrorMessage(cause));
      }
      // Volvemos al paso de la foto para poder reintentar o repetirla.
      setStep(1);
    }
  }

  async function handleConfirm() {
    if (!product || !detection) return;

    setIsSaving(true);
    setError(null);

    try {
      const result = await createCountAction({
        productId: product.id,
        imageUrl: imagePath,
        estimatedCount: detection.estimatedCount,
        confirmedCount,
        confidence: detection.confidence,
        notes,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setSaved({
        id: result.data.id,
        createdAt: result.data.created_at,
        confirmedCount: result.data.confirmed_count,
      });
      setStep(4);
      router.refresh();
    } catch (cause) {
      setError(toErrorMessage(cause));
    } finally {
      setIsSaving(false);
    }
  }

  function handleCountAgain() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    setStep(0);
    setProduct(null);
    setFile(null);
    setPreviewUrl(null);
    setImagePath(null);
    setImageError(null);
    setDetection(null);
    setConfirmedCount(0);
    setNotes('');
    setError(null);
    setSaved(null);
  }

  return (
    <div className="space-y-5">
      <StepIndicator steps={STEPS} current={step} />

      {error ? (
        <Alert tone="danger" title="No hemos podido continuar">
          {error}
        </Alert>
      ) : null}

      {step === 0 ? (
        <>
          <Card>
            <StepProduct
              products={products}
              selectedProductId={product?.id ?? null}
              onSelect={handleSelectProduct}
            />
          </Card>

          <div className="flex justify-end">
            <Button size="lg" disabled={!product} onClick={() => setStep(1)}>
              Continuar
              <ArrowRight aria-hidden="true" className="size-5" />
            </Button>
          </div>
        </>
      ) : null}

      {step === 1 && product ? (
        <>
          <Card>
            <p className="mb-4 text-sm text-brand-600">
              Contando <span className="font-semibold text-brand-900">{product.name}</span>
            </p>
            <ImageUploader
              previewUrl={previewUrl}
              fileName={file?.name ?? null}
              error={imageError}
              onFileSelected={handleFileSelected}
            />
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button variant="secondary" size="lg" onClick={() => setStep(0)}>
              <ArrowLeft aria-hidden="true" className="size-5" />
              Cambiar producto
            </Button>

            <Button
              size="lg"
              disabled={!file}
              onClick={() => file && runDetection(file, imagePath)}
            >
              {error ? 'Reintentar analisis' : 'Analizar foto'}
              <ArrowRight aria-hidden="true" className="size-5" />
            </Button>
          </div>
        </>
      ) : null}

      {step === 2 ? <StepProcessing /> : null}

      {step === 3 && product && detection ? (
        <>
          <Card>
            <StepReview
              product={product}
              previewUrl={previewUrl}
              detection={detection}
              confirmedCount={confirmedCount}
              notes={notes}
              onCountChange={setConfirmedCount}
              onNotesChange={setNotes}
            />
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button variant="secondary" size="lg" onClick={() => setStep(1)} disabled={isSaving}>
              <ArrowLeft aria-hidden="true" className="size-5" />
              Repetir foto
            </Button>

            <Button variant="success" size="lg" onClick={handleConfirm} isLoading={isSaving}>
              <Check aria-hidden="true" className="size-5" />
              Confirmar {confirmedCount} unidades
            </Button>
          </div>
        </>
      ) : null}

      {step === 4 && product && saved ? (
        <StepSuccess
          product={product}
          confirmedCount={saved.confirmedCount}
          createdAt={saved.createdAt}
          countId={saved.id}
          onCountAgain={handleCountAgain}
        />
      ) : null}
    </div>
  );
}
