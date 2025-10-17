import {
  isURL,
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ async: false })
export class IsValidWebsiteConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return true;
    return isURL(value, {
      require_protocol: true,
      protocols: ['http', 'https'],
      require_tld: false,
    });
  }

  defaultMessage() {
    return 'Invalid Website URL';
  }
}

export function IsValidWebsite(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsValidWebsiteConstraint,
    });
  };
}
