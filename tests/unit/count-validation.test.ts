import { describe, expect, it } from 'vitest';
import { detectRequestSchema, inventoryCountSchema } from '@/lib/validation/count';

const PRODUCT_ID = '3f8c1b90-1f4a-4d64-9a5d-9f1c0a1b2c3d';

const VALID = {
  productId: PRODUCT_ID,
  imageUrl: 'user-1/foto.jpg',
  estimatedCount: 10,
  confirmedCount: 12,
  confidence: 0.87,
  notes: '',
};

describe('inventoryCountSchema (validacion de inventario)', () => {
  it('acepta un conteo completo y normaliza los opcionales vacios', () => {
    const result = inventoryCountSchema.safeParse(VALID);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.notes).toBeNull();
      expect(result.data.confidence).toBe(0.87);
    }
  });

  it('rechaza cantidades negativas', () => {
    expect(inventoryCountSchema.safeParse({ ...VALID, confirmedCount: -1 }).success).toBe(false);
    expect(inventoryCountSchema.safeParse({ ...VALID, estimatedCount: -5 }).success).toBe(false);
  });

  it('rechaza cantidades decimales', () => {
    expect(inventoryCountSchema.safeParse({ ...VALID, confirmedCount: 2.5 }).success).toBe(false);
    expect(inventoryCountSchema.safeParse({ ...VALID, estimatedCount: '3.7' }).success).toBe(false);
  });

  it('rechaza cantidades por encima del limite de la base de datos', () => {
    expect(inventoryCountSchema.safeParse({ ...VALID, confirmedCount: 100001 }).success).toBe(
      false,
    );
  });

  it('rechaza valores no numericos escritos a mano', () => {
    expect(inventoryCountSchema.safeParse({ ...VALID, confirmedCount: 'doce' }).success).toBe(
      false,
    );
  });

  it('rechaza la confianza fuera del rango 0-1', () => {
    expect(inventoryCountSchema.safeParse({ ...VALID, confidence: 1.2 }).success).toBe(false);
    expect(inventoryCountSchema.safeParse({ ...VALID, confidence: -0.1 }).success).toBe(false);
  });

  it('acepta la confianza ausente como null', () => {
    const result = inventoryCountSchema.safeParse({ ...VALID, confidence: '' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.confidence).toBeNull();
    }
  });

  it('rechaza un producto que no sea un UUID', () => {
    expect(inventoryCountSchema.safeParse({ ...VALID, productId: 'producto-1' }).success).toBe(
      false,
    );
  });

  it('recorta las notas y limita su longitud', () => {
    const ok = inventoryCountSchema.safeParse({ ...VALID, notes: '  dos botes abiertos  ' });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.notes).toBe('dos botes abiertos');
    }

    expect(inventoryCountSchema.safeParse({ ...VALID, notes: 'x'.repeat(501) }).success).toBe(
      false,
    );
  });
});

describe('detectRequestSchema (cuerpo de /api/detect)', () => {
  it('exige la imagen', () => {
    expect(detectRequestSchema.safeParse({ imageUrl: '' }).success).toBe(false);
    expect(detectRequestSchema.safeParse({}).success).toBe(false);
  });

  it('acepta el producto opcional solo si es un UUID', () => {
    expect(
      detectRequestSchema.safeParse({ imageUrl: 'user-1/foto.jpg', productId: PRODUCT_ID }).success,
    ).toBe(true);
    expect(
      detectRequestSchema.safeParse({ imageUrl: 'user-1/foto.jpg', productId: 'x' }).success,
    ).toBe(false);
  });
});
