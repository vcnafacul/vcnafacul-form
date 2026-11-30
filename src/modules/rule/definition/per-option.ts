export const perOptionDefinition = {
  type: 'object',
  properties: {
    points: { type: 'object', additionalProperties: { type: 'number' } },
  },
  required: ['points'],
  additionalProperties: false,
} as const;
