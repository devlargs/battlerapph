# Email Validation Examples

This document provides examples of how to use the email validation in the application.

## Basic Email Validation

The standard `@IsEmail()` decorator from class-validator provides basic email format validation:

```typescript
import { IsEmail, IsNotEmpty } from 'class-validator';

class UserInput {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;
}
```

**Note**: The custom `@IsValidEmail()` validator also accepts "N/A" as a valid input, which is useful for optional email fields where users can indicate that an email is not applicable.

## Advanced Email Validation

The custom `@IsValidEmail()` decorator provides additional validation options:

```typescript
import { IsValidEmail } from 'src/validators';

class UserInput {
  // Basic usage
  @IsValidEmail()
  email: string;

  // With length constraints
  @IsValidEmail({ maxLength: 100, minLength: 5 })
  email: string;

  // With domain restrictions
  @IsValidEmail({
    allowedDomains: ['company.com', 'partner.org'],
  })
  email: string;

  // With blocked domains
  @IsValidEmail({
    blockedDomains: ['tempmail.com', '10minutemail.com'],
  })
  email: string;

  // Combined options
  @IsValidEmail({
    maxLength: 50,
    minLength: 5,
    allowedDomains: ['gmail.com', 'yahoo.com'],
    blockedDomains: ['tempmail.com'],
  })
  email: string;
}
```

## Usage in GraphQL Input Types

```typescript
import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

@InputType()
export class CreateUserInput {
  @Field()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  @IsString({ message: 'Email must be a string' })
  email: string;
}

@InputType()
export class UpdateUserInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsString({ message: 'Email must be a string' })
  email: string;
}
```

## Validation Messages

The validators provide clear, user-friendly error messages:

- `"Please provide a valid email address or N/A"` - Invalid email format (N/A is also accepted)
- `"Email must be no more than X characters long"` - Exceeds max length
- `"Email must be at least X characters long"` - Below min length
- `"Email must be from one of the allowed domains: domain1, domain2"` - Domain not allowed
- `"Email from domain1, domain2 domains is not allowed"` - Blocked domain

## N/A Support

The custom `@IsValidEmail()` validator accepts "N/A" (case-insensitive) as a valid input, which is useful for:

- Optional email fields where users can indicate no email is available
- Forms where email is not applicable for certain users
- Data migration scenarios where email information is not available

Valid N/A formats:

- `"N/A"`
- `"n/a"`
- `"N/a"`
- `"n/A"`

## Testing

The email validation includes comprehensive test coverage:

- Valid email formats
- Invalid email formats
- Length constraints
- Domain restrictions
- Edge cases (undefined, null, special characters)
- International domains
