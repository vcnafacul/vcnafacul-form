import { BadRequestException } from '@nestjs/common';
import { Strategy } from '../enum/strategy';
import { ConfigSchemaValidationPipe } from './ajv-validations.pipe';
import { CreateRuleDtoInput } from '../dto/create-rule.dto.input';

const pipe = new ConfigSchemaValidationPipe();
const regra = (strategy: Strategy, config: Record<string, unknown>) =>
  ({ name: 'r', description: 'd', type: 'Score', strategy, config }) as CreateRuleDtoInput;

describe('ConfigSchemaValidationPipe', () => {
  describe('PerOption', () => {
    it('aceita só os pontos por opção', () => {
      expect(() => pipe.transform(regra(Strategy.PerOption, { points: { A: 5 } }))).not.toThrow();
    });

    it('recusa config.weight: o peso é o weight da regra (ticket 064/03)', () => {
      expect(() =>
        pipe.transform(regra(Strategy.PerOption, { points: { A: 5 }, weight: 2 })),
      ).toThrow(BadRequestException);
    });
  });

  describe('NumericRange', () => {
    it('recusa faixas sobrepostas', () => {
      const config = {
        ranges: [
          { min: 0, max: 1000, points: 10 },
          { min: 500, max: 2000, points: 5 },
        ],
      };
      expect(() => pipe.transform(regra(Strategy.NumericRange, config))).toThrow(
        'Faixas de ranges se sobrepõem',
      );
    });

    it('aceita faixas que só se encostam no limite', () => {
      const config = {
        ranges: [
          { min: 0, max: 1000, points: 10 },
          { min: 1000, max: 2000, points: 5 },
        ],
      };
      expect(() => pipe.transform(regra(Strategy.NumericRange, config))).not.toThrow();
    });
  });
});
