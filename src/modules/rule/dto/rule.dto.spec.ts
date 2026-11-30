import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateRuleDtoInput } from './create-rule.dto.input';
import { UpdateRuleDtoInput } from './update-rule.dto.input';

const base = {
  name: 'Renda',
  description: 'Renda familiar',
  type: 'Score',
  strategy: 'PerOption',
  config: { points: { A: 1 } },
};

async function weightErrors(
  cls: typeof CreateRuleDtoInput | typeof UpdateRuleDtoInput,
  weight: unknown,
) {
  const dto = plainToInstance(cls, { ...base, weight });
  const errors = await validate(dto);
  return errors.filter((e) => e.property === 'weight');
}

describe.each([
  ['CreateRuleDtoInput', CreateRuleDtoInput],
  ['UpdateRuleDtoInput', UpdateRuleDtoInput],
])('%s — weight', (_, cls) => {
  it('aceita peso positivo, inclusive decimal', async () => {
    expect(await weightErrors(cls, 2)).toHaveLength(0);
    expect(await weightErrors(cls, 0.5)).toHaveLength(0);
  });

  it('aceita ausência de peso', async () => {
    expect(await weightErrors(cls, undefined)).toHaveLength(0);
  });

  it('recusa zero, negativo e texto', async () => {
    expect(await weightErrors(cls, 0)).toHaveLength(1);
    expect(await weightErrors(cls, -1)).toHaveLength(1);
    expect(await weightErrors(cls, 'dois')).toHaveLength(1);
  });
});

describe.each([
  ['CreateRuleDtoInput', CreateRuleDtoInput],
  ['UpdateRuleDtoInput', UpdateRuleDtoInput],
])('%s — active', (_, cls) => {
  const activeErrors = async (active: unknown) => {
    const errors = await validate(plainToInstance(cls, { ...base, active }));
    return errors.filter((e) => e.property === 'active');
  };

  it('aceita true, false e ausência', async () => {
    expect(await activeErrors(true)).toHaveLength(0);
    expect(await activeErrors(false)).toHaveLength(0);
    expect(await activeErrors(undefined)).toHaveLength(0);
  });

  it('recusa o que não é booleano', async () => {
    expect(await activeErrors('sim')).toHaveLength(1);
  });
});
