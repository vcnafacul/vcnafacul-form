/**
 * Como a resposta de uma pergunta `Number` é digitada e mostrada
 * (tickets/065, card 04b). O valor salvo é sempre número; pergunta sem
 * formato vale como inteiro.
 */
export enum NumberFormat {
  Integer = 'integer',
  Decimal = 'decimal',
  Currency = 'currency',
}
