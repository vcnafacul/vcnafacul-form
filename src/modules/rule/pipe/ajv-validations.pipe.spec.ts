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

    const encostadas = (primeira: object = {}, segunda: object = {}) => ({
      ranges: [
        { min: 0, max: 1000, points: 10, ...primeira },
        { min: 1000, max: 2000, points: 5, ...segunda },
      ],
    });

    it('recusa faixas encostadas quando as duas incluem o limite (ticket 064/02)', () => {
      expect(() => pipe.transform(regra(Strategy.NumericRange, encostadas()))).toThrow(
        'As faixas 0–1000 e 1000–2000 incluem o mesmo valor (1000)',
      );
    });

    it('aceita faixas encostadas quando só uma inclui o limite', () => {
      expect(() =>
        pipe.transform(regra(Strategy.NumericRange, encostadas({ includeMax: false }))),
      ).not.toThrow();
      expect(() =>
        pipe.transform(regra(Strategy.NumericRange, encostadas({}, { includeMin: false }))),
      ).not.toThrow();
    });

    it('aceita faixas encostadas quando nenhuma inclui o limite', () => {
      expect(() =>
        pipe.transform(
          regra(Strategy.NumericRange, encostadas({ includeMax: false }, { includeMin: false })),
        ),
      ).not.toThrow();
    });

    it('aceita faixas com intervalo entre elas', () => {
      const config = {
        ranges: [
          { min: 0, max: 1000, points: 10 },
          { min: 1001, max: 2000, points: 5 },
        ],
      };
      expect(() => pipe.transform(regra(Strategy.NumericRange, config))).not.toThrow();
    });

    it('recusa includeMin/includeMax no config: o limite é de cada faixa', () => {
      const config = { ranges: [{ min: 0, max: 10, points: 1 }], includeMin: true };
      expect(() => pipe.transform(regra(Strategy.NumericRange, config))).toThrow(
        BadRequestException,
      );
    });

    it('recusa includeMin/includeMax que não sejam booleanos', () => {
      const config = { ranges: [{ min: 0, max: 10, points: 1, includeMax: 'não' }] };
      expect(() => pipe.transform(regra(Strategy.NumericRange, config))).toThrow(
        BadRequestException,
      );
    });
  });
});
