import { CurrencyIdrPipe } from './currency-idr-pipe';

describe('CurrencyIdrPipe', () => {
  const pipe = new CurrencyIdrPipe();

  it('formats numeric amounts as Indonesian Rupiah without decimals', () => {
    expect(pipe.transform(18500000)).toBe('Rp\u00a018.500.000');
    expect(pipe.transform(0)).toBe('Rp\u00a00');
  });

  it('returns fallback Rp0 for nullish or NaN values', () => {
    expect(pipe.transform(null)).toBe('Rp0');
    expect(pipe.transform(undefined)).toBe('Rp0');
    expect(pipe.transform(Number.NaN)).toBe('Rp0');
  });
});
