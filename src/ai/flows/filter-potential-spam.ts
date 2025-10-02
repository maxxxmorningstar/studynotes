'use server';

/**
 * @fileOverview Implements a spam filter flow using Genkit to determine if a message is likely spam.
 *
 * - `filterPotentialSpam`: A function that takes a message string and returns a boolean indicating if it's spam.
 * - `FilterPotentialSpamInput`: The input type for the `filterPotentialSpam` function.
 * - `FilterPotentialSpamOutput`: The return type for the `filterPotentialSpam` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FilterPotentialSpamInputSchema = z.object({
  message: z.string().describe('The message to check for spam.'),
});
export type FilterPotentialSpamInput = z.infer<typeof FilterPotentialSpamInputSchema>;

const FilterPotentialSpamOutputSchema = z.object({
  isSpam: z.boolean().describe('Whether the message is likely spam (true) or not (false).'),
});
export type FilterPotentialSpamOutput = z.infer<typeof FilterPotentialSpamOutputSchema>;

export async function filterPotentialSpam(input: FilterPotentialSpamInput): Promise<FilterPotentialSpamOutput> {
  return filterPotentialSpamFlow(input);
}

const prompt = ai.definePrompt({
  name: 'filterPotentialSpamPrompt',
  input: {schema: FilterPotentialSpamInputSchema},
  output: {schema: FilterPotentialSpamOutputSchema},
  prompt: `You are an AI assistant designed to detect spam messages.
  Analyze the following message and determine if it is spam. Return true if the message is spam, and false if it is not spam.

  Message: {{{message}}}
  `,
});

const filterPotentialSpamFlow = ai.defineFlow(
  {
    name: 'filterPotentialSpamFlow',
    inputSchema: FilterPotentialSpamInputSchema,
    outputSchema: FilterPotentialSpamOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
