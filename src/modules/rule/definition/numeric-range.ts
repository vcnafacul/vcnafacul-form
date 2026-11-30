export const numericRangeDefinition = {
  type: 'object',
  properties: {
    ranges: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        properties: {
          min: { type: ['number', 'null'] },
          max: { type: ['number', 'null'] },
          points: { type: 'number' },
          // Se o limite entra na faixa. Ausente = entra (ticket 064/02).
          includeMin: { type: 'boolean' },
          includeMax: { type: 'boolean' },
        },
        required: ['points'],
        additionalProperties: false,
      },
    },
  },
  required: ['ranges'],
  additionalProperties: false,
} as const;
