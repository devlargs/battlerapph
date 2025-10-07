import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

export interface EmailValidationOptions {
  minLength?: number;
  maxLength?: number;
  allowedDomains?: string[];
  blockedDomains?: string[];
}

@ValidatorConstraint({ name: 'isValidEmail', async: false })
export class IsValidEmailConstraint implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    if (value === undefined || value === null) return true; // Let @IsOptional handle undefined/null
    if (value === '') return false; // empty string should fail when validator is present

    const options = (args.constraints[0] as EmailValidationOptions) || {};

    // Allow "N/A" as a valid input
    if (value.toLowerCase() === 'n/a') {
      return true;
    }

    // Basic email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return false;
    }

    // Check length constraints
    if (options.minLength && value.length < options.minLength) {
      return false;
    }
    if (options.maxLength && value.length > options.maxLength) {
      return false;
    }

    // Check domain restrictions
    if (options.allowedDomains && options.allowedDomains.length > 0) {
      const domain = value.split('@')[1];
      if (!options.allowedDomains.includes(domain)) {
        return false;
      }
    }

    // Check blocked domains
    if (options.blockedDomains && options.blockedDomains.length > 0) {
      const domain = value.split('@')[1];
      if (options.blockedDomains.includes(domain)) {
        return false;
      }
    }

    return true;
  }

  defaultMessage(args: ValidationArguments) {
    const options = (args.constraints[0] as EmailValidationOptions) || {};
    const value = (args.object as any)[args.property];

    if (value === '') {
      return 'Email is required';
    }

    if (value.toLowerCase() === 'n/a') {
      return 'Email is valid';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'Please provide a valid email address or N/A';
    }

    if (options.maxLength && value.length > options.maxLength) {
      return `Email must be no more than ${options.maxLength} characters long`;
    }

    if (options.minLength && value.length < options.minLength) {
      return `Email must be at least ${options.minLength} characters long`;
    }

    if (options.allowedDomains && options.allowedDomains.length > 0) {
      return 'Email must be from one of the allowed domains';
    }

    if (options.blockedDomains && options.blockedDomains.length > 0) {
      return 'Email domain is not allowed';
    }

    return 'Please provide a valid email address or N/A';
  }
}

export function IsValidEmail(
  options?: EmailValidationOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isValidEmail',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [options],
      validator: IsValidEmailConstraint,
    });
  };
}
