import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { BaseSchema } from 'src/common/base/base.schema';
import { AnswerCollectionType } from './enum/answer-collection-type';
import { AnswerType } from './enum/answer-type';
import { NumberFormat } from './enum/number-format';
import { ComplexCondition } from './types/complex-condition';

@Schema({ timestamps: true, versionKey: false })
export class Question extends BaseSchema {
  @Prop({ required: true })
  text: string; // Enunciado da pergunta

  @Prop()
  helpText?: string; // Texto auxiliar

  @Prop({ enum: AnswerType, required: true })
  answerType: AnswerType;

  @Prop({ enum: NumberFormat })
  format?: NumberFormat; // Só em perguntas Number; ausente = inteiro

  @Prop({ enum: AnswerCollectionType, default: AnswerCollectionType.Single })
  collection: AnswerCollectionType;

  @Prop({ type: ComplexCondition, default: null })
  conditions?: ComplexCondition;

  @Prop({
    type: [String],
    default: [],
    validate: {
      validator: function (this: Question, value: string[]) {
        if (this.answerType === AnswerType.Options) {
          return Array.isArray(value) && value.length > 0;
        }
        return true;
      },
      message: 'Options é obrigatório quando AnswerType for Options',
    },
  })
  options?: string[];

  @Prop({ default: true })
  active: boolean; // Se a questão está ativa no banco

  static createCopy(question: Question): Question {
    return {
      _id: new Types.ObjectId(),
      text: `${question.text}`,
      // Sem ajuda, o campo fica de fora: `${undefined}` gravava o texto "undefined".
      ...(question.helpText ? { helpText: question.helpText } : {}),
      answerType: question.answerType,
      ...(question.format ? { format: question.format } : {}),
      collection: question.collection,
      conditions: question.conditions,
      options: question.options,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
}

export type QuestionDocument = HydratedDocument<Question>;
export default SchemaFactory.createForClass(Question);

//Exemplo
//
//text: "Qual é a sua renda mensal?",
//helpText: "Considerar salários, pensões e benefícios recebidos."
