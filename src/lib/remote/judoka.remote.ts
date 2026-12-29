import { error } from '@sveltejs/kit';
import { command } from '$app/server';
import { z } from 'zod';

import type { Category } from '#types/category.type';

import { categoriesCollection } from '#db/categories-collection';
import { generateCategory } from '#db/create-cateogry';
import { db } from '#db/firebase';
import { isNotByeMatch } from '#models/ranking/category';

import { getCategory } from '../db';

const MoveJudokaInputSchema = z.object({
  judokaId: z.string(),
  newCategoryId: z.string(),
  originalCategoryId: z.string(),
});

async function getCategoryWithId(
  transaction: FirebaseFirestore.Transaction,
  categoryRef: FirebaseFirestore.DocumentReference,
) {
  const categorySnapshot = await transaction.get(categoryRef);

  if (!categorySnapshot.exists) {
    error(404, 'Category not found');
  }

  const categoryData = categorySnapshot.data();
  const category = {
    id: categorySnapshot.id,
    ...categoryData,
  } as Category;

  const origHasStarted = category.matches
    .filter(isNotByeMatch)
    .some(match => Boolean(match.winner));

  if (origHasStarted) {
    error(400, 'Cannot move judoka from a category with completed matches');
  }

  return category;
}

export const moveJudokaCommand = command(
  MoveJudokaInputSchema,
  async ({ judokaId, newCategoryId, originalCategoryId }) => {
    if (originalCategoryId === newCategoryId) {
      error(400, 'Original and new categories cannot be the same');
    }

    const originalCategoryRef = categoriesCollection.doc(originalCategoryId);
    const newCategoryRef = categoriesCollection.doc(newCategoryId);

    await db.runTransaction(async (transaction) => {
      const [originalCategory, targetCategory] = await Promise.all([
        getCategoryWithId(transaction, originalCategoryRef),
        getCategoryWithId(transaction, newCategoryRef),
      ]);

      const judokaToMove = originalCategory.athletes.find(j => j.id === judokaId);
      if (!judokaToMove) {
        error(404, 'Judoka not found in original category');
      }

      const origAthletes = originalCategory.athletes.filter(j => j.id !== judokaId);
      const targetAthletes = [...targetCategory.athletes, judokaToMove];

      const regeneratedOrig = generateCategory({
        athletes: origAthletes,
        doubleBronze: originalCategory.doubleBronze,
        duration: originalCategory.duration,
        name: originalCategory.name,
        tournament: originalCategory.tournament,
        type: originalCategory.type,
      });

      const regeneratedTarget = generateCategory({
        athletes: targetAthletes,
        doubleBronze: targetCategory.doubleBronze,
        duration: targetCategory.duration,
        name: targetCategory.name,
        tournament: targetCategory.tournament,
        type: targetCategory.type,
      });

      transaction.set(originalCategoryRef, regeneratedOrig);
      transaction.set(newCategoryRef, regeneratedTarget);
    });

    return {
      newCategoryId,
      originalCategoryId,
    };
  },
);

export const markWeightCheckedCommand = command(
  z.object({
    categoryId: z.string(),
    judokaId: z.string(),
  }),
  async ({ categoryId, judokaId }) => {
    const category = await getCategory(categoryId);
    if (!category) {
      error(404, 'Category not found');
    }

    const judoka = category.athletes.find(j => j.id === judokaId);
    if (!judoka) {
      error(404, 'Judoka not found in category');
    }

    await db.collection('categories').doc(categoryId).update({
      athletes: category.athletes.map((j) => {
        if (j.id === judokaId) {
          return {
            ...j,
            weightChecked: true,
          };
        }
        return j;
      }),
    });
  },
);
