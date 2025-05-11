import { GraphQLError } from 'graphql';

export class ForbiddenError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: {
        code: 'FORBIDDEN',
      },
    });
  }
}

export class ValidationError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: {
        code: 'VALIDATION_ERROR',
      },
    });
  }
}

export class ResourceInUseError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: {
        code: 'RESOURCE_IN_USE',
      },
    });
  }
}

export class ResourceCreationError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: {
        code: 'RESOURCE_CREATION_ERROR',
      },
    });
  }
}

export class ResourceUpdateError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: {
        code: 'RESOURCE_UPDATE_ERROR',
      },
    });
  }
}

export class FileOperationError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: {
        code: 'FILE_OPERATION_ERROR',
      },
    });
  }
}
