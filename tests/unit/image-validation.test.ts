import { describe, expect, it } from 'vitest';
import {
  MAX_IMAGE_SIZE_BYTES,
  buildImagePath,
  extensionForType,
  formatBytes,
  validateImageFile,
} from '@/lib/image';

describe('validateImageFile', () => {
  it('acepta los formatos habituales de camara y galeria', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp', 'image/heic']) {
      expect(validateImageFile({ type, size: 1024 })).toEqual({ ok: true });
    }
  });

  it('rechaza los formatos no admitidos explicando cuales valen', () => {
    const result = validateImageFile({ type: 'application/pdf', size: 1024 });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/JPG, PNG, WEBP o HEIC/);
    }
  });

  it('rechaza los archivos vacios', () => {
    const result = validateImageFile({ type: 'image/jpeg', size: 0 });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/vacio/i);
    }
  });

  it('rechaza las imagenes por encima del limite e indica el tamano', () => {
    const result = validateImageFile({ type: 'image/jpeg', size: MAX_IMAGE_SIZE_BYTES + 1 });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('8.0 MB');
    }
  });

  it('acepta una imagen justo en el limite', () => {
    expect(validateImageFile({ type: 'image/jpeg', size: MAX_IMAGE_SIZE_BYTES })).toEqual({
      ok: true,
    });
  });
});

describe('formatBytes', () => {
  it('usa la unidad adecuada', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2 KB');
    expect(formatBytes(3 * 1024 * 1024)).toBe('3.0 MB');
  });
});

describe('buildImagePath', () => {
  it('coloca la imagen dentro de la carpeta del usuario', () => {
    // Las politicas de storage exigen que la primera carpeta sea el id.
    expect(buildImagePath('user-1', 'image/png', 'abc')).toBe('user-1/abc.png');
    expect(buildImagePath('user-1', 'image/jpeg', 'abc')).toBe('user-1/abc.jpg');
  });

  it('cae en jpg ante un tipo desconocido', () => {
    expect(extensionForType('image/avif')).toBe('jpg');
  });
});
