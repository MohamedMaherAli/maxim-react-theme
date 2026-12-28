import type { Plugin } from 'vite';

interface SchemaField {
  id: string;
  fields?: SchemaField[];
  conditions?: { id: string }[];
}

interface Schema {
  settings: SchemaField[];
  components: { fields: SchemaField[] }[];
}

/**
 * Drops the conditions of collection fields that name a field outside their collection.
 * Self-contained: the plugin below sends its source to the browser.
 */
export function dropOuterConditions(schema: Schema): void {
  const lists = [schema.settings, ...schema.components.map((c) => c.fields)];
  for (const collection of lists.flat()) {
    const siblings = new Set(collection.fields?.map((f) => f.id));
    for (const field of collection.fields ?? []) {
      field.conditions = field.conditions?.filter((c) => siblings.has(c.id));
    }
  }
}

/**
 * Dev only. The engine's local theme editor (checked up to 1.0.294) looks up a collection field's
 * `conditions` in the collection's own row, so a condition on a theme setting never holds and the
 * field stays hidden: the product and category pickers of the promo phrases and the ad bar.
 * Salla's dashboard handles these conditions, so twilight.json is right as it is. Here the local
 * editor shows both pickers; the setting still decides which one the card uses.
 * Remove this once the engine resolves such conditions.
 */
export function devCollectionConditions(): Plugin {
  return {
    name: 'maxim:dev-collection-conditions',
    apply: 'serve',
    transform(code, id) {
      if (id !== '\0virtual:twilight/schema' || !code.includes('const schema =')) return;
      return { code: `${code}\n(${dropOuterConditions.toString()})(schema);`, map: null };
    },
  };
}
