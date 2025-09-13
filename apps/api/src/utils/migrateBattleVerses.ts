/**
 * Migration utility to populate verseClean field for existing battles
 * Run this once after deploying the new search functionality
 */

import { Model } from 'mongoose';
import { BattleDocument } from '../modules/battle/battle.model';
import { cleanSearchText } from './searchTextPreprocessor';

export async function migrateBattleVerses(
  battleModel: Model<BattleDocument>,
): Promise<void> {
  console.log('Starting battle verse migration...');

  try {
    // Find all battles that have verses but no verseClean field
    const battlesWithVerses = await battleModel
      .find({
        verse: { $exists: true, $ne: null, $ne: '' },
        $or: [
          { verseClean: { $exists: false } },
          { verseClean: null },
          { verseClean: '' },
        ],
      })
      .exec();

    console.log(`Found ${battlesWithVerses.length} battles to migrate`);

    let updated = 0;
    const batchSize = 100;

    for (let i = 0; i < battlesWithVerses.length; i += batchSize) {
      const batch = battlesWithVerses.slice(i, i + batchSize);

      const bulkOps = batch.map((battle) => ({
        updateOne: {
          filter: { _id: battle._id },
          update: {
            $set: {
              verseClean: cleanSearchText(battle.verse, { removeHtml: true }),
            },
          },
        },
      }));

      const result = await battleModel.bulkWrite(bulkOps);
      updated += result.modifiedCount;

      console.log(
        `Migrated batch ${Math.floor(i / batchSize) + 1}: ${result.modifiedCount} battles updated`,
      );
    }

    console.log(
      `Migration completed! Updated ${updated} battles with verseClean field`,
    );

    // Create text index if it doesn't exist
    try {
      await battleModel.collection.createIndex(
        {
          verseClean: 'text',
          name: 'text',
        },
        {
          weights: { verseClean: 10, name: 5 },
          name: 'battle_text_search',
        },
      );
      console.log('Text search index created successfully');
    } catch (indexError: any) {
      if (indexError.code === 85) {
        console.log('Text search index already exists');
      } else {
        console.error('Error creating text search index:', indexError.message);
      }
    }
  } catch (error: any) {
    console.error('Migration failed:', error.message);
    throw error;
  }
}

/**
 * Helper function to run migration from command line or in service
 */
export function createMigrationRunner(battleModel: Model<BattleDocument>) {
  return {
    async run(): Promise<void> {
      return migrateBattleVerses(battleModel);
    },

    async checkMigrationStatus(): Promise<{
      total: number;
      migrated: number;
      pending: number;
    }> {
      const total = await battleModel.countDocuments({
        verse: { $exists: true, $ne: null, $ne: '' },
      });

      const migrated = await battleModel.countDocuments({
        verse: { $exists: true, $ne: null, $ne: '' },
        verseClean: { $exists: true, $ne: null, $ne: '' },
      });

      return {
        total,
        migrated,
        pending: total - migrated,
      };
    },
  };
}
