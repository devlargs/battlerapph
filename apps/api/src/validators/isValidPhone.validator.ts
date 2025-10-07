import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ async: false })
export class IsValidPhoneConstraint implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    if (!value) return true; // Let @IsOptional handle empty values

    // Allow "N/A" as a valid input
    if (value.toLowerCase() === 'n/a') {
      return true;
    }

    // Basic phone validation - at least 10 characters for actual phone numbers
    const [options] = args.constraints;

    // Check for minimum length (only for actual phone numbers, not N/A)
    if (options?.minLength && value.length < options.minLength) {
      return false;
    }

    // Check for maximum length
    if (options?.maxLength && value.length > options.maxLength) {
      return false;
    }

    return true;
  }

  defaultMessage(args: ValidationArguments) {
    const [options] = args.constraints;

    if (options?.maxLength) {
      return `Phone number must be no more than ${options.maxLength} characters long or N/A`;
    }

    if (options?.minLength) {
      return `Phone number must be at least ${options.minLength} characters long or N/A`;
    }

    return 'Please provide a valid phone number or N/A';
  }
}

export interface PhoneValidationOptions {
  maxLength?: number;
  minLength?: number;
}

export function IsValidPhone(
  options?: PhoneValidationOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [options],
      validator: IsValidPhoneConstraint,
    });
  };
}
