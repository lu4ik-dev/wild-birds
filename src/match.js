import birds from './data/birds.json';
import questions from './data/questions.json';

export const traits = ['energy', 'social', 'curiosity', 'boldness', 'focus', 'routine'];

function similarity(scores, profile) {
  const variance = scores.reduce((sum, score, i) => sum + (score - profile[traits[i]]) ** 2, 0) / traits.length;
  return 100 - Math.sqrt(variance);
}

export function matchBird(answers) {
  const scores = traits.map(trait => {
    const prompts = questions.filter(question => question.trait === trait);
    const total = prompts.reduce((sum, question) => {
      const answer = answers[question.id];
      return sum + (question.reverse ? 4 - answer : answer);
    }, 0);
    return Math.round(total * 25 / prompts.length);
  });
  const closest = birds.reduce((best, bird) => {
    const score = similarity(scores, bird.traits);
    return score > best.score ? { bird: bird.id, score } : best;
  }, { score: -Infinity });
  return { bird: closest.bird, match: Math.round(closest.score), scores };
}

export function resultHash(result) {
  return '#result/' + [result.bird, result.match, ...result.scores].join('/');
}

export function readResult(hash) {
  const [route, bird, ...values] = hash.replace(/^#/, '').split('/');
  if (route !== 'result' || !birds.some(item => item.id === bird) || values.length !== traits.length + 1) return null;
  if (!values.every(value => /^\d{1,3}$/.test(value) && Number(value) <= 100)) return null;
  const [match, ...scores] = values.map(Number);
  return { bird, match, scores };
}

export function readLocal(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('wild-bird:' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal(key, value) {
  try {
    localStorage.setItem('wild-bird:' + key, JSON.stringify(value));
  } catch {
    // The session remains usable when storage is disabled or full.
  }
}
