// Checks the content files before they go online: node check.mjs
import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url)));
const has = file => existsSync(new URL(file, import.meta.url));
const settings = read('content/settings.json'), { products } = read('content/products.json');
const occasions = settings.occasions.map(o => o.name);

for (const key of ['phone', 'whatsapp']) assert.match(settings[key], /^\d{10}$/, `${key} must be 10 digits`);
for (const o of settings.occasions) {
  assert(has(o.thumb), `${o.name}: picture ${o.thumb} is missing`);
  assert(products.some(p => p.show && p.category === o.name), `${o.name} has no products to show`);
}
for (const p of products) {
  assert(p.name && p.description, 'every product needs a name and a description');
  assert(occasions.includes(p.category), `${p.name}: "${p.category}" is not one of ${occasions.join(', ')}`);
  for (const file of [p.photo, p.video].filter(Boolean)) assert(has(file), `${p.name}: ${file} is missing`);
}
assert(!JSON.stringify([settings, products]).includes('[PLACEHOLDER'), 'a [PLACEHOLDER] would be visible on the website');
console.log(`OK: ${products.length} products in ${occasions.length} occasions`);
