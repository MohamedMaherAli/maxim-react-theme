import { describe, expect, it } from 'vitest';
import { dropOuterConditions } from '../../vite-plugins/dev-collection-conditions';
import manifest from '../../twilight.json';

describe('dropOuterConditions', () => {
  it('drops conditions on fields outside the collection and keeps the rest', () => {
    const schema = {
      settings: [
        { id: 'by_category' },
        {
          id: 'promo',
          conditions: [{ id: 'by_category' }],
          fields: [
            { id: 'products', conditions: [{ id: 'by_category' }] },
            { id: 'color', conditions: [{ id: 'products' }] },
          ],
        },
      ],
      components: [{ fields: [{ id: 'items', fields: [{ id: 'x', conditions: [{ id: 'y' }] }] }] }],
    };
    dropOuterConditions(schema);
    const promo = schema.settings[1];
    expect(promo.conditions).toHaveLength(1);
    expect(promo.fields?.map((f) => f.conditions?.length)).toEqual([0, 1]);
    expect(schema.components[0].fields[0].fields[0].conditions).toEqual([]);
  });
});

// The local editor only offers a picker for the exact lower-case source name.
it('names the product source in lower case everywhere in twilight.json', () => {
  expect(JSON.stringify(manifest)).not.toContain('"source":"Products"');
});
