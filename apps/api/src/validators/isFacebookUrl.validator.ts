import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isFacebookUrl } from 'largs-utils';

@ValidatorConstraint({ async: false })
export class IsFacebookUrlConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return true;
    return isFacebookUrl(value);
  }

  defaultMessage() {
    return 'Invalid Facebook URL';
  }
}

export function IsFacebookUrl(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsFacebookUrlConstraint,
    });
  };
}
