import { defineFunction } from '@aws-amplify/backend';

export const creditWise = defineFunction({
  name: 'credit-wise',
  entry: './handler.ts',
});
