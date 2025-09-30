// A Genkit flow for suggesting upsells based on the current order.

'use server';

/**
 * @fileOverview This file defines a Genkit flow that suggests additional items or upgrades to users based on their current order.
 * Specifically, the LLM makes a determination about which items to include in its response.
 *
 * - `suggestUpsells` - An asynchronous function that takes an `Order` as input and returns a `UpsellSuggestions` object.
 * - `Order` - The input type for the `suggestUpsells` function, representing the user's current order.
 * - `UpsellSuggestions` - The output type for the `suggestUpsells` function, containing an array of suggested items and a summary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OrderItemSchema = z.object({
  name: z.string().describe('The name of the item.'),
  quantity: z.number().int().positive().describe('The quantity of the item.'),
  price: z.number().positive().describe('The price of the item.'),
  specialRequests: z.string().optional().describe('Any special requests for the item.'),
});

const OrderSchema = z.object({
  items: z.array(OrderItemSchema).describe('The items in the order.'),
});

export type Order = z.infer<typeof OrderSchema>;

const UpsellSuggestionsSchema = z.object({
  suggestions: z.array(z.string()).describe('Suggested items or upgrades.'),
  summary: z.string().describe('A summary of why these items are suggested.'),
});

export type UpsellSuggestions = z.infer<typeof UpsellSuggestionsSchema>;

export async function suggestUpsells(order: Order): Promise<UpsellSuggestions> {
  return upsellFlow(order);
}

const upsellPrompt = ai.definePrompt({
  name: 'upsellPrompt',
  input: {schema: OrderSchema},
  output: {schema: UpsellSuggestionsSchema},
  prompt: `You are a helpful restaurant assistant that suggests relevant items or upgrades to customers based on their current order.

Suggest 3 items that would complement the current order, providing a brief explanation for each suggestion.

Current Order:
{{#each items}}
- {{quantity}} x {{name}} (\${{price}})
{{/each}}
`,
});

const upsellFlow = ai.defineFlow(
  {
    name: 'upsellFlow',
    inputSchema: OrderSchema,
    outputSchema: UpsellSuggestionsSchema,
  },
  async order => {
    const {output} = await upsellPrompt(order);
    return output!;
  }
);
