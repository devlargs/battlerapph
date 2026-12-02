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
    if (value === undefined || value === null) return false; // Fail for undefined/null unless @IsOptional is used
    if (value === '') return false; // Empty strings should fail validation

    const options = (args.constraints[0] as PhoneValidationOptions) || {};

    // Allow "N/A" as a valid input
    if (value.toLowerCase() === 'n/a') {
      return true;
    }

    // Check if contains only valid phone characters
    if (/[^0-9+()\-\s]/.test(value)) {
      return false;
    }

    // Check length constraints first if provided
    if (options.minLength && value.length < options.minLength) {
      return false;
    }
    if (options.maxLength && value.length > options.maxLength) {
      return false;
    }

    // Extract only digits to check minimum digit count
    const digitsOnly = value.replace(/[^0-9]/g, '');

    // Check if phone has at least 10 digits (reasonable minimum for valid phone numbers)
    if (digitsOnly.length < 10) {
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

    if (value === undefined || value === null) {
      return 'Phone number is required';
    }

    if (value === '') {
      return 'Phone number is required';
    }

    if (value && value.toLowerCase() === 'n/a') {
      return 'Phone number is valid';
    }

    if (/[^0-9+()\-\s]/.test(value)) {
      return 'Please provide a valid phone number or N/A';
    }

    // Check length constraints first if provided
    if (options.minLength && value.length < options.minLength) {
      return `Phone number must be at least ${options.minLength} characters long`;
    }

    if (options.maxLength && value.length > options.maxLength) {
      return `Phone number must be no more than ${options.maxLength} characters long`;
    }

    // Check minimum digit count
    const digitsOnly = value.replace(/[^0-9]/g, '');
    if (digitsOnly.length < 10) {
      return 'Phone number must contain at least 10 digits';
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
