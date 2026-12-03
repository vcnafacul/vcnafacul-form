import { ValidationPipe } from '@nestjs/common';
import { CreateQuestionDtoInput } from './create-question.dto.input';
import { UpdateQuestionDtoInput } from './update-question.dto.input';
import { AnswerType } from '../enum/answer-type';
import { AnswerCollectionType } from '../enum/answer-collection-type';
import { NumberFormat } from '../enum/number-format';

/** O mesmo pipe do `main.ts`: o `whitelist` descarta o que não está no DTO. */
const pipe = new ValidationPipe({ whitelist: true, transform: true });
const corpo = {
  sectionId: 's1',
  text: 'Renda da família',
  answerType: AnswerType.Number,
  collection: AnswerCollectionType.Single,
};

describe('formato da pergunta de número nos DTOs (tickets/065, 04b)', () => {
  it.each(Object.values(NumberFormat))('⚠️ criar: "%s" sobrevive ao whitelist', async (format) => {
    const dto = (await pipe.transform(
      { ...corpo, format },
      { type: 'body', metatype: CreateQuestionDtoInput },
    )) as CreateQuestionDtoInput;
    expect(dto.format).toBe(format);
  });

  it('⚠️ editar: o formato sobrevive ao whitelist', async () => {
    const dto = (await pipe.transform(
      { format: NumberFormat.Currency },
      { type: 'body', metatype: UpdateQuestionDtoInput },
    )) as UpdateQuestionDtoInput;
    expect(dto.format).toBe(NumberFormat.Currency);
  });

  it('formato desconhecido é recusado', async () => {
    await expect(
      pipe.transform(
        { ...corpo, format: 'percent' },
        { type: 'body', metatype: CreateQuestionDtoInput },
      ),
    ).rejects.toBeDefined();
  });
});
