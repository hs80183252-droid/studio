'use server';

import { suggestUpsells, type Order, type UpsellSuggestions } from '@/ai/flows/ai-powered-upselling';

export async function getUpsellSuggestions(order: Order): Promise<UpsellSuggestions> {
  try {
    const suggestions = await suggestUpsells(order);
    return suggestions;
  } catch (error) {
    console.error('Error in getUpsellSuggestions:', error);
    throw new Error('Failed to fetch AI suggestions.');
  }
}
