import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import {
  FeedbackField,
  FeedbackPage,
  VALID_FIELDS_BY_PAGE,
} from 'src/modules/feedback/feedback.model';

@ValidatorConstraint({ async: false })
export class IsValidFeedbackFieldConstraint
  implements ValidatorConstraintInterface
{
  validate(value: unknown, args: ValidationArguments) {
    const obj = args.object as { page: FeedbackPage };
    const validFields = VALID_FIELDS_BY_PAGE[obj.page];
    if (!validFields) return true;
    return validFields.includes(value as FeedbackField);
  }

  defaultMessage(args: ValidationArguments) {
    const obj = args.object as { page: FeedbackPage };
    const validFields = VALID_FIELDS_BY_PAGE[obj.page];
    return `Invalid field for ${obj.page} page. Valid fields are: ${validFields?.join(', ')}`;
  }
}

export function IsValidFeedbackField(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsValidFeedbackFieldConstraint,
    });
  };
}
