import { registerEnumType } from '@nestjs/graphql';

export enum DocumentStatus {
  EMPTY = 'EMPTY',
  IN_PROGRESS = 'IN_PROGRESS',
  PUBLISHED = 'PUBLISHED',
}

registerEnumType(DocumentStatus, {
  name: 'DocumentStatus',
  description: 'The status of the document',
});
