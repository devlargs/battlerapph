import { registerEnumType } from '@nestjs/graphql';

export enum BattleType {
  ONE_VS_ONE = 'ONE_VS_ONE',
  TWO_VS_TWO = 'TWO_VS_TWO',
  THREE_VS_THREE = 'THREE_VS_THREE',
  FIVE_VS_FIVE = 'FIVE_VS_FIVE',
  ROYAL_RUMBLE = 'ROYAL_RUMBLE',
}

export enum VerseStatus {
  EMPTY = 'EMPTY',
  IN_PROGRESS = 'IN_PROGRESS',
  PUBLISHED = 'PUBLISHED',
}

registerEnumType(BattleType, {
  name: 'BattleType',
  description: 'The type of battle',
});

registerEnumType(VerseStatus, {
  name: 'VerseStatus',
  description: 'The status of the battle',
});

export enum VerseReferenceScope {
  LINE = 'line',
  VERSE_GROUP = 'verse-group',
  HIGHLIGHT = 'highlight',
}

export enum VerseReferenceKind {
  LINE_REFERENCE = 'line-reference',
  LINE_PARODY = 'line-parody',
  LINE_VERSE_GROUP = 'line-verse-group',
  VERSE_GROUP_PARODY = 'verse-group-parody',
  HIGHLIGHT_EMCEE = 'highlight-emcee',
  HIGHLIGHT_LEAGUE = 'highlight-league',
  HIGHLIGHT_BATTLE = 'highlight-battle',
  HIGHLIGHT_EVENT = 'highlight-event',
  HIGHLIGHT_VERSE_GROUP = 'highlight-verse-group',
  EXTERNAL = 'external',
}

registerEnumType(VerseReferenceScope, {
  name: 'VerseReferenceScope',
  description: 'Where a verse reference is attached',
});

registerEnumType(VerseReferenceKind, {
  name: 'VerseReferenceKind',
  description: 'What a verse reference points to',
});
