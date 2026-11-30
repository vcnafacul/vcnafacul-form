import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { RuleType } from '../enum/rule-type';
import { Strategy } from '../enum/strategy';

export class CreateRuleDtoInput {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty({ enum: RuleType })
  @IsEnum(RuleType)
  type: RuleType;

  @ApiProperty({ enum: Strategy, required: false })
  @IsOptional()
  @IsEnum(Strategy)
  strategy?: Strategy;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsMongoId()
  questionId?: string;

  @ApiProperty({ type: Object, required: true })
  @IsObject()
  config: any;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  weight?: number;

  @ApiProperty({
    required: false,
    default: true,
    description: 'Regra inativa não entra no cálculo',
  })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
