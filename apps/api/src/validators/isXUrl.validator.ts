import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isTwitterUrl } from 'largs-utils';

@ValidatorConstraint({ async: false })
export class IsXUrlConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return true;
    return isTwitterUrl(value);
  }

  defaultMessage() {
    return 'Invalid X (Twitter) URL';
  }
}

export function IsXUrl(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsXUrlConstraint,
    });
  };
}
