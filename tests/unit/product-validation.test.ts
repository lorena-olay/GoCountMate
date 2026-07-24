import { describe, expect, it } from 'vitest';
import { productSchema } from '@/lib/validation/product';
import { toFieldErrors } from '@/lib/validation';

const VALID = {
  name: 'Whey Protein Chocolate',
  brand: 'NutriPro',
  sku: 'WP-CHOC-1KG',
  category: 'Proteinas',
  barcode: '',
  expectedStock: '' as string | number,
  imageUrl: '',
};

describe('productSchema', () => {
  it('acepta un producto con solo los campos obligatorios', () => {
    const result = productSchema.safeParse(VALID);

    expect(result.success).toBe(true);
    if (result.success) {
      // Los campos opcionales vacios se normalizan a null para la base de datos.
      expect(result.data.barcode).toBeNull();
      expect(result.data.expectedStock).toBeNull();
      expect(result.data.imageUrl).toBeNull();
    }
  });

  it('recorta los espacios sobrantes', () => {
    const result = productSchema.safeParse({ ...VALID, name: '  Creatina  ' });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Creatina');
    }
  });

  it('exige nombre, marca, SKU y categoria', () => {
    const result = productSchema.safeParse({
      ...VALID,
      name: 'A',
      brand: '',
      sku: '',
      category: '',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = toFieldErrors(result.error);
      expect(errors.name?.[0]).toContain('al menos 2 caracteres');
      expect(errors.brand?.[0]).toContain('marca');
      expect(errors.sku?.[0]).toContain('SKU');
      expect(errors.category?.[0]).toContain('categoria');
    }
  });

  it('rechaza nombres mas largos que el limite de la base de datos', () => {
    const result = productSchema.safeParse({ ...VALID, name: 'x'.repeat(121) });
    expect(result.success).toBe(false);
  });

  describe('codigo de barras', () => {
    it('acepta uno valido', () => {
      const result = productSchema.safeParse({ ...VALID, barcode: '8412345678905' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.barcode).toBe('8412345678905');
      }
    });

    it('rechaza uno demasiado corto', () => {
      const result = productSchema.safeParse({ ...VALID, barcode: '123' });
      expect(result.success).toBe(false);
    });
  });

  describe('stock esperado', () => {
    it('convierte el texto del formulario en numero', () => {
      const result = productSchema.safeParse({ ...VALID, expectedStock: '24' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.expectedStock).toBe(24);
      }
    });

    it('acepta el cero', () => {
      const result = productSchema.safeParse({ ...VALID, expectedStock: '0' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.expectedStock).toBe(0);
      }
    });

    it('rechaza valores negativos y decimales', () => {
      expect(productSchema.safeParse({ ...VALID, expectedStock: '-1' }).success).toBe(false);
      expect(productSchema.safeParse({ ...VALID, expectedStock: '2.5' }).success).toBe(false);
    });
  });

  describe('imagen', () => {
    it('exige que la direccion sea http o https', () => {
      expect(
        productSchema.safeParse({ ...VALID, imageUrl: 'https://cdn.ejemplo.com/whey.jpg' }).success,
      ).toBe(true);
      expect(productSchema.safeParse({ ...VALID, imageUrl: 'javascript:alert(1)' }).success).toBe(
        false,
      );
    });
  });
});
