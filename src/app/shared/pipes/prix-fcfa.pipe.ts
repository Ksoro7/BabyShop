import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'prixFcfa' })
export class PrixFcfaPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    const formatted = Number.isInteger(value)
      ? value.toString()
      : value.toFixed(2).replace(/\.?0+$/, '');
    return formatted + ' FCFA';
  }
}
