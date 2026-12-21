import { ValidationPipe } from '@nestjs/common';
import mongoose from 'mongoose';
import { CreateSubmissionDtoInput } from './create-submission.dto.input';
import SubmissionSchema from '../submission.schema';

// O schema só usa a classe FormFull como referência; carregar o schema real dela quebra no ts-jest.
jest.mock('../../form-full/schema/form-full.schema', () => ({ FormFull: class FormFull {} }));

/** O mesmo pipe do `main.ts`: o `whitelist` descarta o que não está no DTO. */
const pipe = new ValidationPipe({ whitelist: true, transform: true });
const corpo = {
  inscriptionId: 'insc-1',
  userId: 'user-1',
  studentId: 'student-1',
  answers: [{ questionId: '507f1f77bcf86cd799439011', question: 'Renda?', answer: 1000 }],
};
const dadosPessoais = { name: 'Fulana', email: 'fulana@x.com', birthday: '2008-05-01' };

const transformar = (body: object) =>
  pipe.transform(body, {
    type: 'body',
    metatype: CreateSubmissionDtoInput,
  }) as Promise<CreateSubmissionDtoInput>;

describe('submissão sem nome, e-mail e nascimento (068/01)', () => {
  it('aceita a submissão sem os três campos', async () => {
    const dto = await transformar(corpo);
    expect(dto.studentId).toBe('student-1');
  });

  it('a api antiga ainda manda os três: não recusa e descarta', async () => {
    const dto = await transformar({ ...corpo, ...dadosPessoais });
    expect(dto).not.toHaveProperty('name');
    expect(dto).not.toHaveProperty('email');
    expect(dto).not.toHaveProperty('birthday');
  });

  it('o schema não grava os três nem os exige', () => {
    const Model = mongoose.model('SubmissionSemDadosPessoais', SubmissionSchema);
    const doc = new Model({
      ...corpo,
      ...dadosPessoais,
      form: new mongoose.Types.ObjectId(),
    });
    expect(doc.validateSync()).toBeUndefined();
    const gravado = doc.toObject() as unknown as Record<string, unknown>;
    expect(gravado.name).toBeUndefined();
    expect(gravado.email).toBeUndefined();
    expect(gravado.birthday).toBeUndefined();
    expect(gravado.userId).toBe('user-1');
  });
});
