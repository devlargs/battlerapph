import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

export interface PhoneValidationOptions {
  minLength?: number;
  maxLength?: number;
  allowedCountries?: string[];
}

@ValidatorConstraint({ name: 'isValidPhone', async: false })
export class IsValidPhoneConstraint implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    if (value === undefined || value === null) return true; // Let @IsOptional handle undefined/null
    if (value === '') return false; // empty string should fail when validator is present

    const options = (args.constraints[0] as PhoneValidationOptions) || {};

    // Allow "N/A" as a valid input
    if (value.toLowerCase() === 'n/a') {
      return true;
    }

    // Check if contains only valid phone characters
    if (/[^0-9+()\-\s]/.test(value)) {
      return false;
    }

    // Check length constraints
    if (options.minLength && value.length < options.minLength) {
      return false;
    }
    if (options.maxLength && value.length > options.maxLength) {
      return false;
    }

    // Check country restrictions
    if (options.allowedCountries && options.allowedCountries.length > 0) {
      // Simple country code check based on phone number format
      const hasValidCountryCode = options.allowedCountries.some((country) => {
        if (country === 'US' && /^\+?1[\d\s\-\(\)]{10,}$/.test(value))
          return true;
        if (country === 'CA' && /^\+?1[\d\s\-\(\)]{10,}$/.test(value))
          return true;
        if (country === 'PH' && /^\+?63[\d\s\-\(\)]{10,}$/.test(value))
          return true;
        return false;
      });

      if (!hasValidCountryCode) {
        return false;
      }
    }

    return true;
  }

  defaultMessage(args: ValidationArguments) {
    const options = (args.constraints[0] as PhoneValidationOptions) || {};
    const value = (args.object as any)[args.property];

    if (value === '') {
      return 'Phone number is required';
    }

    if (value.toLowerCase() === 'n/a') {
      return 'Phone number is valid';
    }

    if (/[^0-9+()\-\s]/.test(value)) {
      return 'Please provide a valid phone number or N/A';
    }

    if (options.minLength && value.length < options.minLength) {
      return `Phone number must be at least ${options.minLength} characters long`;
    }

    if (options.maxLength && value.length > options.maxLength) {
      return `Phone number must be no more than ${options.maxLength} characters long`;
    }

    if (options.allowedCountries && options.allowedCountries.length > 0) {
      return 'Phone number must be from one of the allowed countries';
    }

    return 'Please provide a valid phone number or N/A';
  }
}

export function IsValidPhone(
  options?: PhoneValidationOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isValidPhone',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [options],
      validator: IsValidPhoneConstraint,
    });
  };
}
