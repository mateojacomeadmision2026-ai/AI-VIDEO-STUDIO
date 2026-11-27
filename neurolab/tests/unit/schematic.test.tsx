import { describe, expect, it } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { Schematic } from '../../src/components/Schematic';
import { viewById } from '../../src/diagrams/views';

describe('selección por capas en los esquemas', () => {
  const view = viewById.get('coronal')!;
  it('todas las estructuras visibles son seleccionables por clic y por teclado', () => {
    const picked: string[] = [];
    const { container } = render(<Schematic view={view} onSelect={(s) => picked.push(s.id)} />);
    const shapes = container.querySelectorAll('[data-shape]');
    expect(shapes.length).toBe(view.shapes.length);
    fireEvent.click(container.querySelector('[data-shape="talamo-der"]')!);
    fireEvent.keyDown(container.querySelector('[data-shape="talamo-izq"]')!, { key: 'Enter' });
    expect(picked).toEqual(['talamo-der', 'talamo-izq']);
  });
  it('al ocultar una capa, sus estructuras desaparecen y no pueden seleccionarse', () => {
    const picked: string[] = [];
    const { container } = render(<Schematic view={view} hiddenLayers={new Set(['nucleos'])} onSelect={(s) => picked.push(s.id)} />);
    expect(container.querySelector('[data-layer="nucleos"]')).toBeNull();
    expect(container.querySelector('[data-shape="talamo-der"]')).toBeNull();
    expect(container.querySelectorAll('[data-layer="ventriculos"]').length).toBeGreaterThan(0);
  });
  it('cada forma tiene nombre accesible y rol de botón', () => {
    const { container } = render(<Schematic view={view} />);
    container.querySelectorAll('[data-shape]').forEach((el) => {
      expect(el.getAttribute('role')).toBe('button');
      expect(el.getAttribute('aria-label')).toBeTruthy();
    });
  });
});
