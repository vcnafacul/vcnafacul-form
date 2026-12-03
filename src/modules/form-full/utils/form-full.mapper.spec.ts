import { Types } from 'mongoose';
import { formFullMapper } from './form-full.mapper';

const pergunta = (extra: Record<string, unknown>) => ({
  _id: new Types.ObjectId(),
  text: 'Pergunta',
  answerType: 'Number',
  collection: 'Single',
  active: true,
  createdAt: new Date(),
  ...extra,
});

describe('formFullMapper: formato da pergunta de número (tickets/065, 04b)', () => {
  it('⚠️ a cópia do processo seletivo leva o formato, e só de quem tem', () => {
    const form = {
      _id: new Types.ObjectId(),
      name: 'Socioeconômico',
      sections: [
        {
          _id: new Types.ObjectId(),
          name: 'Renda',
          active: true,
          createdAt: new Date(),
          questions: [pergunta({ format: 'currency' }), pergunta({})],
        },
      ],
    };

    const [comFormato, semFormato] = formFullMapper(form as never, null, 'insc1').sections[0]
      .questions;

    expect(comFormato.format).toBe('currency');
    expect(semFormato).not.toHaveProperty('format');
  });
});
