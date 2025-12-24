import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[appOnlyNumber]'
})
export class OnlyNumberDirective {

  constructor() { }
  @HostListener('keydown', ['$event']) onKeyDown(event: KeyboardEvent) {
    const inputElement = event.target as HTMLInputElement;
    const currentValue = inputElement.value;

    // Allow special keys
    const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab', 'Delete'];
    if (allowedKeys.indexOf(event.key) !== -1) {
      return;
    }

    // Prevent non-numeric characters
    if (isNaN(Number(event.key))) {
      event.preventDefault();
    }

    // Prevent '0' as the first character
    if (event.key === '0' && currentValue.length === 0) {
      event.preventDefault();
    }
  }
}
