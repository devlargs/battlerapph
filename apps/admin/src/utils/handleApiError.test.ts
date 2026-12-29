import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './handleApiError';

const raised = (message: string) => ({ code: 'P0001', message });

describe('getErrorMessage for judging keys', () => {
  it('asks for judge content when the comment is empty', () => {
    expect(getErrorMessage(raised('battle_judging_content: every judge needs a comment'))).toBe(
      'Please enter judge content'
    );
  });

  it('names the vote count the battle type needs', () => {
    expect(
      getErrorMessage(
        raised('battle_judging_vote_count: TWO_VS_TWO needs exactly 2 different votes per judge')
      )
    ).toBe('Please select exactly 2 emcees');
    expect(
      getErrorMessage(
        raised('battle_judging_vote_count: ONE_VS_ONE needs exactly 1 different vote per judge')
      )
    ).toBe('Please select exactly 1 emcee');
  });

  it('rejects a battler as judge', () => {
    expect(
      getErrorMessage(raised('battle_judging_battler: emc_1 is one of the battle emcees'))
    ).toBe('Judge cannot be the same as battler');
  });

  it('rejects the same judge twice', () => {
    expect(getErrorMessage(raised('battle_judging_duplicate: jdg_1 appears more than once'))).toBe(
      'This judge is already added'
    );
  });

  it('rejects a judge id that matches nobody', () => {
    expect(
      getErrorMessage(raised('battle_judging_unknown_judge: no emcee or judge has id jdg_x'))
    ).toBe('Please select a judge or enter judge name');
  });

  it('keeps the plain sentence for other keys', () => {
    expect(getErrorMessage(raised('battle_judging_promo: promo battles cannot have judging'))).toBe(
      'Promo battles cannot have judging.'
    );
  });
});

describe('getErrorMessage for a founder', () => {
  it('says when the emcee is another founder', () => {
    expect(
      getErrorMessage({
        code: '23505',
        message: 'duplicate key value violates unique constraint "founders_emcee_id_key"',
        details: 'Key (emcee_id)=(emc_1) already exists.',
      })
    ).toBe('That emcee is already linked to another founder.');
  });
});

describe('getErrorMessage for tournament keys', () => {
  it('explains a locked match', () => {
    expect(
      getErrorMessage(
        raised("tournament_match_locked: clear the next round's match before changing this one")
      )
    ).toBe("The next round already used this match's winner. Clear that match first.");
  });

  it('names the team size of a side', () => {
    expect(
      getErrorMessage(raised('tournament_side_size: each side needs 2 emcee(s), or none'))
    ).toBe('Each side needs two emcees, or none until announced.');
    expect(
      getErrorMessage(raised('tournament_side_size: each side needs 1 emcee(s), or none'))
    ).toBe('Each side needs one emcee, or none until announced.');
  });
});
