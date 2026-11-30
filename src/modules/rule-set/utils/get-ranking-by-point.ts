import { Types } from 'mongoose';
import { Submission } from 'src/modules/submission/submission.schema';
import { RuleSet } from '../rule-set.schema';
import { Rank } from '../value-object/rank';
import { UserByPoint } from '../value-object/user-by-point';
import { convertUserPointToRank } from './convert-user-point-to-rank';
import { applyScoreRule } from './apply-score-rule';
import { Strategy } from 'src/modules/rule/enum/strategy';

export function getRankingByPoint(
  subs: Map<string, Submission>,
  ruleSet: RuleSet,
  users: string[],
): Rank[] {
  const ranking: UserByPoint[] = [];
  for (const user of users) {
    const sub = subs.get(user);
    // Quem não respondeu o formulário fica de fora do ranking
    if (!sub) continue;

    const answersByQ = new Map<string, any>(
      sub.answers.map((a: { questionId: Types.ObjectId; answer: any }) => [
        a.questionId.toString(),
        a.answer,
      ]),
    );
    let total = 0;
    for (const rule of ruleSet.scoringRules) {
      // Regra inativa não entra no cálculo; sem o campo (anterior a ele) conta como ativa
      if (rule.active === false) continue;
      // Regra sem peso gravado (anterior ao campo) conta como peso 1
      const weight = rule.weight ?? 1;
      if (rule.strategy === Strategy.ComputedInverseProportional) {
        total += applyScoreRule(rule, null, answersByQ) * weight;
      } else {
        const qId = String(rule.question._id);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const value: any = answersByQ.get(qId);
        total += applyScoreRule(rule, value) * weight;
      }
    }
    ranking.push({ userId: user, totalScore: total });
  }
  return convertUserPointToRank(ranking);
}
