import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { country } from './countries';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  phoneNumber: string = '';
  countries = country;
  countriesByCode: { [key: string]: any } = {};

  constructor() {
    this.initializeCountriesLookup();
    console.log(this.countriesByCode);
    
  }

  initializeCountriesLookup(): void {
    this.countries.forEach(countryData => {
      if (!this.countriesByCode[countryData.tel_code]) {
        this.countriesByCode[countryData.tel_code] = [];
      }
      this.countriesByCode[countryData.tel_code].push(countryData);
    });
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.phoneNumber = input.value;
    console.log('Phone number entered:', this.phoneNumber);
  }

  numberOnly(e: KeyboardEvent): boolean {
    const regex = new RegExp('^[0-9 ]+$');
    const str = String.fromCharCode(!e.charCode ? e.which : e.charCode);
    if (regex.test(str)) {
      return true;
    }
    e.preventDefault();
    return false;
  }

  matchedCountries: any[] = [];
  formattedPhoneNumber: string = '';
  isPhoneNumberValid: boolean = false;
  validationMessage: string = '';

  checkNumber(): void {
    console.log('Checking phone number:', this.phoneNumber);
    
    // Normalize the phone number - remove spaces, dashes, +
    const normalized = this.phoneNumber.replace(/[\s\-+]/g, '');
    
    // Try to match against tel_codes, starting with longest
    const telCodes = Object.keys(this.countriesByCode).sort((a, b) => b.length - a.length);
    
    for (const code of telCodes) {
      if (normalized.startsWith(code)) {
        this.matchedCountries = this.countriesByCode[code];
        console.log('Matched countries:', this.matchedCountries);
        
        // Use the first country for formatting and validation
        const primaryCountry = this.matchedCountries[0];
        
        // Format the phone number according to tel_format
        this.formattedPhoneNumber = this.formatPhoneNumber(normalized, primaryCountry);
        console.log('Formatted phone number:', this.formattedPhoneNumber);
        
        // Validate the phone number
        this.isPhoneNumberValid = this.validatePhoneNumber(normalized, primaryCountry);
        this.validationMessage = this.getValidationMessage(normalized, primaryCountry);
        console.log('Is phone number valid:', this.isPhoneNumberValid);
        console.log('Validation message:', this.validationMessage);
        return;
      }
    }
    
    // No match found
    this.matchedCountries = [];
    this.formattedPhoneNumber = '';
    this.isPhoneNumberValid = false;
    this.validationMessage = '';
    console.log('No matching country found');
  }

  formatPhoneNumber(phoneNumber: string, countryData: any): string {
    const format = countryData.tel_format;
    const telCode = countryData.tel_code;
    
    // Extract the digits after the country code
    const digitsAfterCode = phoneNumber.substring(telCode.length);
    
    // Replace # in format with corresponding digits
    let result = '';
    let digitIndex = 0;
    
    for (let i = 0; i < format.length; i++) {
      const char = format[i];
      
      if (char === '#') {
        if (digitIndex < digitsAfterCode.length) {
          result += digitsAfterCode[digitIndex];
          digitIndex++;
        }
      } else {
        result += char;
      }
    }
    
    return result;
  }

  validatePhoneNumber(phoneNumber: string, countryData: any): boolean {
    const format = countryData.tel_format;
    const telCode = countryData.tel_code;
    
    // Count the number of # in the format
    const expectedDigits = (format.match(/#/g) || []).length;
    
    // Extract the digits after the country code
    const digitsAfterCode = phoneNumber.substring(telCode.length);
    
    // Check if the number of digits matches the expected count
    return digitsAfterCode.length === expectedDigits;
  }

  getValidationMessage(phoneNumber: string, countryData: any): string {
    const format = countryData.tel_format;
    const telCode = countryData.tel_code;
    
    // Count the number of # in the format
    const expectedDigits = (format.match(/#/g) || []).length;
    
    // Extract the digits after the country code
    const digitsAfterCode = phoneNumber.substring(telCode.length);
    const actualDigits = digitsAfterCode.length;
    
    if (actualDigits === expectedDigits) {
      return 'Valid';
    } else if (actualDigits < expectedDigits) {
      return `Not enough characters (${actualDigits}/${expectedDigits})`;
    } else {
      return `Too many characters (${actualDigits}/${expectedDigits} ${this.phoneNumber.replace(/[\s\-+]/g, '')})`;
    }
  }
}
