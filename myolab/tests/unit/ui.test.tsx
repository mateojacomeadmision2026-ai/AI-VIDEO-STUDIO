import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { App } from '../../src/App';
import { UserDataProvider } from '../../src/lib/store';

beforeEach(() => { window.scrollTo = () => {}; (window as unknown as { matchMedia: unknown }).matchMedia = (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); });

describe('interfaz', () => {
  it('renderiza una ficha con porciones y estado de revisión', async () => {
    location.hash = '#/musculo/deltoides';
    render(<UserDataProvider><App /></UserDataProvider>);
    expect(await screen.findByRole('heading', { level: 1, name: 'Deltoides' })).toBeTruthy();
    expect(screen.getAllByText(/Porción acromial/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/sin revisión experta/).length).toBeGreaterThan(0);
    await waitFor(() => expect(screen.getByText(/Validación automática: sin errores/)).toBeTruthy());
  });
  it('la página de cobertura informa 0 errores de validación', async () => {
    location.hash = '#/cobertura';
    render(<UserDataProvider><App /></UserDataProvider>);
    expect((await screen.findByTestId('validation-errors')).textContent).toBe('0');
    await new Promise((r) => setTimeout(r, 50));
  });
});
