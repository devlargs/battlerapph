import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isInstagramUrl } from 'largs-utils';

@ValidatorConstraint({ async: false })
export class IsInstagramUrlConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return true;
    return isInstagramUrl(value);
  }

  defaultMessage() {
    return 'Invalid Instagram URL';
  }
}

export function IsInstagramUrl(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsInstagramUrlConstraint,
    });
  };
}
