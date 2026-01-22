import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'brCurrency',
  standalone: true
})
export class BrCurrencyPipe implements PipeTransform {
  
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || isNaN(value)) {
      return 'R$ 0,00';
    }

    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
}
