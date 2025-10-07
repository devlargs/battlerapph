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
    if (value === undefined || value === null) return false; // Fail for undefined/null unless @IsOptional is used
    if (value === '') return false; // Empty strings should fail validation

    const options = (args.constraints[0] as EmailValidationOptions) || {};

    // Allow "N/A" as a valid input
    if (value.toLowerCase() === 'n/a') {
      return true;
    }

    // Check for consecutive dots first (before regex validation)
    if (value.includes('..')) {
      return false;
    }

    // Check length constraints first (before regex validation)
    if (options.minLength && value.length < options.minLength) {
      return false;
    }
    if (options.maxLength && value.length > options.maxLength) {
      return false;
    }

    // Basic email regex - more comprehensive to handle special characters like +
    const emailRegex =
      /^[a-zA-Z0-9]([a-zA-Z0-9._+\-]*[a-zA-Z0-9])?@[a-zA-Z0-9]([a-zA-Z0-9.\-]*[a-zA-Z0-9])?\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(value)) {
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

    if (value === undefined || value === null) {
      return 'Email is required';
    }

    if (value === '') {
      return 'Email is required';
    }

    if (value && value.toLowerCase() === 'n/a') {
      return 'Email is valid';
    }

    // Check for consecutive dots
    if (value.includes('..')) {
      return 'Please provide a valid email address or N/A';
    }

    // Check length constraints first
    if (options.maxLength && value.length > options.maxLength) {
      return `Email must be no more than ${options.maxLength} characters long`;
    }

    if (options.minLength && value.length < options.minLength) {
      return `Email must be at least ${options.minLength} characters long`;
    }

    // Check email format
    if (
      !/^[a-zA-Z0-9]([a-zA-Z0-9._+\-]*[a-zA-Z0-9])?@[a-zA-Z0-9]([a-zA-Z0-9.\-]*[a-zA-Z0-9])?\.[a-zA-Z]{2,}$/.test(
        value,
      )
    ) {
      return 'Please provide a valid email address or N/A';
    }

    // Check domain restrictions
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
