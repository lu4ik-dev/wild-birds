import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const traits = ['energy', 'social', 'curiosity', 'boldness', 'focus', 'routine'];
const habitats = ['forest', 'garden', 'wetlands', 'mountains', 'coast', 'grassland'];
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const imagePattern = /^art\/birds\/[a-z0-9][a-z0-9-]*\.(webp|png|jpg|gif|avif)$/i;
export const root = new URL('../', import.meta.url);

const text = value => typeof value === 'string' && value.trim().length > 0;
const bilingual = value => value && text(value.en) && text(value.ru);
const longDescription = value => bilingual(value) && ['en', 'ru'].every(lang => value[lang].trim().split(/\s*\n\s*\n\s*/).length >= 3);
const score = value => Number.isInteger(value) && value >= 0 && value <= 100;

export async function validate(name, records) {
  const limits = name === 'birds' ? [30, 50] : [60, 100];
  if (!Array.isArray(records) || records.length < limits[0] || records.length > limits[1]) {
    throw new Error(`Количество записей должно быть от ${limits[0]} до ${limits[1]}.`);
  }
  const ids = new Set();
  for (const [index, item] of records.entries()) {
    if (!item || typeof item.id !== 'string' || !idPattern.test(item.id) || ids.has(item.id)) {
      throw new Error(`Запись ${index + 1} должна иметь уникальный латинский ID.`);
    }
    ids.add(item.id);
    if (name === 'birds') {
      if (!bilingual(item.name) || !longDescription(item.description) || !text(item.latin) ||
          !habitats.includes(item.habitat) || !traits.every(trait => score(item.traits?.[trait])) ||
          typeof item.image !== 'string' || !imagePattern.test(item.image)) {
        throw new Error(`${item.id} — проверьте названия, описания (от трёх абзацев), место обитания, оценки 0–100 и путь к портрету.`);
      }
      try {
        await access(new URL(join('public', item.image).replaceAll('\\', '/'), root));
      } catch {
        throw new Error(`${item.id} — файл ${item.image} не найден.`);
      }
    } else if (!bilingual(item.prompt) || !traits.includes(item.trait) || typeof item.reverse !== 'boolean') {
      throw new Error(`${item.id} — заполните вопрос на двух языках, черту и направление шкалы.`);
    }
  }
  if (name === 'questions' && !traits.every(trait => records.some(item => item.trait === trait))) {
    throw new Error('Для каждой из шести черт нужен хотя бы один вопрос.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const name of ['birds', 'questions']) {
    const records = JSON.parse(await readFile(new URL(`src/data/${name}.json`, root), 'utf8'));
    await validate(name, records);
    console.log(`${name}: ${records.length} records passed validation`);
  }
}
