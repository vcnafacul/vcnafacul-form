import { AnswerCollectionType } from 'src/modules/question/enum/answer-collection-type';
import { AnswerType } from 'src/modules/question/enum/answer-type';
import { NumberFormat } from 'src/modules/question/enum/number-format';
import { validateAndNormalizeValue } from './validate-and-normalize';

function validar(answer: unknown, format?: NumberFormat) {
  return () =>
    validateAndNormalizeValue({ questionId: 'q1', question: 'Renda', answer }, {
      answerType: AnswerType.Number,
      collection: AnswerCollectionType.Single,
      format,
    } as never);
}

describe('resposta de pergunta de número pelo formato (tickets/065, 04b)', () => {
  it('⚠️ sem formato: aceita o que sempre aceitou', () => {
    for (const valor of [3, '3', 1.2345, -5]) {
      expect(validar(valor)).not.toThrow();
    }
    expect(validar('abc')).toThrow('Esperado number');
  });

  it('inteiro explícito: recusa decimal e negativo', () => {
    expect(validar(3, NumberFormat.Integer)).not.toThrow();
    expect(validar(0, NumberFormat.Integer)).not.toThrow();
    expect(validar(1.5, NumberFormat.Integer)).toThrow('Esperado número inteiro');
    expect(validar(-1, NumberFormat.Integer)).toThrow('maior ou igual a zero');
  });

  it.each([NumberFormat.Decimal, NumberFormat.Currency])(
    '%s: até 2 casas, sem negativo',
    (format) => {
      for (const valor of [0, 7.5, 1234.56, '1234.56', 0.07, 1.1, 99999999.99]) {
        expect(validar(valor, format)).not.toThrow();
      }
      expect(validar(1.234, format)).toThrow('até 2 casas');
      expect(validar(-0.01, format)).toThrow('maior ou igual a zero');
      expect(validar(Infinity, format)).toThrow('maior ou igual a zero');
    },
  );
});
