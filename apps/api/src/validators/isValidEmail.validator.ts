import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ async: false })
export class IsValidEmailConstraint implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    if (!value) return true; // Let @IsOptional handle empty values

    // Allow "N/A" as a valid input
    if (value.toLowerCase() === 'n/a') {
      return true;
    }

    // Basic email regex pattern
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(value)) {
      return false;
    }

    // Additional validation rules
    const [options] = args.constraints;

    // Check for maximum length
    if (options?.maxLength && value.length > options.maxLength) {
      return false;
    }

    // Check for minimum length
    if (options?.minLength && value.length < options.minLength) {
      return false;
    }

    // Check for allowed domains (if specified)
    if (options?.allowedDomains && options.allowedDomains.length > 0) {
      const domain = value.split('@')[1];
      if (!options.allowedDomains.includes(domain)) {
        return false;
      }
    }

    // Check for blocked domains (if specified)
    if (options?.blockedDomains && options.blockedDomains.length > 0) {
      const domain = value.split('@')[1];
      if (options.blockedDomains.includes(domain)) {
        return false;
      }
    }

    return true;
  }

  defaultMessage(args: ValidationArguments) {
    const [options] = args.constraints;

    if (options?.maxLength) {
      return `Email must be no more than ${options.maxLength} characters long`;
    }

    if (options?.minLength) {
      return `Email must be at least ${options.minLength} characters long`;
    }

    if (options?.allowedDomains) {
      return `Email must be from one of the allowed domains: ${options.allowedDomains.join(', ')}`;
    }

    if (options?.blockedDomains) {
      return `Email from ${options.blockedDomains.join(', ')} domains is not allowed`;
    }

    return 'Please provide a valid email address or N/A';
  }
}

export interface EmailValidationOptions {
  maxLength?: number;
  minLength?: number;
  allowedDomains?: string[];
  blockedDomains?: string[];
}

export function IsValidEmail(
  options?: EmailValidationOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [options],
      validator: IsValidEmailConstraint,
    });
  };
}
