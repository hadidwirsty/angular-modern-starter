import { Pipe, PipeTransform } from '@angular/core';

const IDR_FORMATTER = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

@Pipe({
  name: 'currencyIdr',
})
export class CurrencyIdrPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return 'Rp0';
    }

    return IDR_FORMATTER.format(value);
  }
}
