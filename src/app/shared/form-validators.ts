// form-validators.ts
// Checks for values the backend cannot read. It answers those with a bare
// 400 Bad Request before any of our code runs, so they are caught in the form.

import { AbstractControl, ValidationErrors } from '@angular/forms';

/** The backend holds these fields as whole numbers, so 4.5 is refused. */
export function wholeNumber(control: AbstractControl): ValidationErrors | null {
  const v = control.value;
  if (v === null || v === undefined || v === '') return null;
  return Number.isInteger(Number(v)) ? null : { wholeNumber: true };
}
