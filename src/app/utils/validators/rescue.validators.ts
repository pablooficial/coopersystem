import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function maxRescueAmountValidator(maxAmount: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    
    if (value === null || value === undefined || value === 0) {
      return null;
    }

    if (value > maxAmount) {
      return {
        maxRescueAmount: {
          max: maxAmount,
          actual: value
        }
      };
    }

    return null;
  };
}

export function validCurrencyValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    
    if (value === null || value === undefined) {
      return null;
    }

    if (typeof value !== 'number' || isNaN(value) || value < 0) {
      return {
        invalidCurrency: true
      };
    }

    return null;
  };
}
