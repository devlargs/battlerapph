import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isValidSocialLink } from 'largs-utils';

@ValidatorConstraint({ async: false })
export class IsValidSocialLinkConstraint
  implements ValidatorConstraintInterface
{
  validate(value: string, args: ValidationArguments) {
    if (!value) return true;
    const [platform] = args.constraints;
    return isValidSocialLink(value, platform);
  }

  defaultMessage(args: ValidationArguments) {
    const [platform] = args.constraints;
    return `Invalid ${platform.charAt(0).toUpperCase() + platform.slice(1)} URL`;
  }
}

export function IsValidSocialLink(
  platform: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [platform],
      validator: IsValidSocialLinkConstraint,
    });
  };
}
