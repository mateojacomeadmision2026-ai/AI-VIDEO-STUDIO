import { describe, expect, it } from 'vitest';
import { isOrganVisible, useAtlas } from './atlasStore';

describe('atlas', () => {
  it('aislar muestra solo la estructura seleccionada', () => {
    useAtlas.getState().select('liver');
    useAtlas.getState().toggleIsolate();
    const s = useAtlas.getState();
    expect(isOrganVisible(s, 'liver', 'viscera')).toBe(true);
    expect(isOrganVisible(s, 'stomach', 'viscera')).toBe(false);
  });
  it('ocultar capas y restablecer', () => {
    useAtlas.getState().reset();
    useAtlas.getState().toggleLayer('skin');
    expect(isOrganVisible(useAtlas.getState(), 'skin', 'skin')).toBe(false);
    useAtlas.getState().reset();
    expect(isOrganVisible(useAtlas.getState(), 'skin', 'skin')).toBe(true);
  });
  it('no se puede aislar sin selección', () => {
    useAtlas.getState().reset();
    useAtlas.getState().toggleIsolate();
    expect(useAtlas.getState().isolated).toBe(false);
  });
});
