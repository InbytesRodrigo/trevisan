import { getDatabase } from '@netlify/database';
import defaults from '../../backend/site-defaults.json' with { type: 'json' };
import catalogDefaults from '../../backend/catalog-defaults.json' with { type: 'json' };

export const defaultCatalogOptions = {
  categories: [
    { slug: 'impressoras', name: 'Impressoras' },
    { slug: 'multifuncionais', name: 'Multifuncionais' },
    { slug: 'scanners', name: 'Scanners' },
  ],
  formats: ['A4', 'A3'],
  printTypes: ['Colorido', 'Monocromatico'],
};

const slugifyOption = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function normalizeCatalogOptions(data = {}) {
  const cleanList = (value) => (Array.isArray(value) ? value.map((item) => String(item).trim()).filter(Boolean) : []);
  const categories = (Array.isArray(data.categories) ? data.categories : defaultCatalogOptions.categories)
    .map((item) => (typeof item === 'string' ? { slug: slugifyOption(item), name: item.trim() } : { slug: item.slug || slugifyOption(item.name), name: String(item.name || '').trim() }))
    .filter((item) => item.name && item.slug);
  return {
    categories,
    formats: Array.isArray(data.formats) ? cleanList(data.formats) : defaultCatalogOptions.formats,
    printTypes: Array.isArray(data.printTypes) ? cleanList(data.printTypes) : defaultCatalogOptions.printTypes,
  };
}

export async function getCatalogOptions() {
  return normalizeCatalogOptions(await getSingleton('catalog-options'));
}

const seed = { ...defaults, 'catalog-products': catalogDefaults, 'catalog-options': defaultCatalogOptions, files: [], chats: [], messages: [], leads: [], users: [] };
const db = () => getDatabase();

export async function getDocument(collection, id) {
  const rows = await db().sql`SELECT data FROM site_documents WHERE collection = ${collection} AND id = ${id}`;
  return rows[0]?.data ?? null;
}

export async function putDocument(collection, id, data) {
  await db().sql`INSERT INTO site_documents (collection, id, data)
    VALUES (${collection}, ${String(id)}, ${JSON.stringify(data)}::jsonb)
    ON CONFLICT (collection, id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`;
  return data;
}

export async function updateChatPresence(id, lastSeenAt, visitorPage) {
  const rows = await db().sql`UPDATE site_documents
    SET data = data || ${JSON.stringify({ lastSeenAt, visitorPage })}::jsonb, updated_at = NOW()
    WHERE collection = ${'chats'} AND id = ${String(id)} RETURNING data`;
  return rows[0]?.data ?? null;
}

export async function deleteDocument(collection, id) {
  const rows = await db().sql`DELETE FROM site_documents WHERE collection = ${collection} AND id = ${String(id)} RETURNING id`;
  return rows.length > 0;
}

export async function getSingleton(collection) {
  const fallback = seed[collection] ?? [];
  await db().sql`INSERT INTO site_documents (collection, id, data)
    VALUES (${collection}, ${'_singleton'}, ${JSON.stringify(fallback)}::jsonb)
    ON CONFLICT (collection, id) DO NOTHING`;
  return (await getDocument(collection, '_singleton')) ?? fallback;
}

export async function putSingleton(collection, data) {
  return putDocument(collection, '_singleton', data);
}

export async function listDocuments(collection) {
  const rows = await db().sql`SELECT data FROM site_documents WHERE collection = ${collection} AND id <> ${'_singleton'} ORDER BY updated_at DESC`;
  return rows.map((row) => row.data);
}

export async function listVisibleChats(recent) {
  const rows = await db().sql`SELECT data FROM site_documents
    WHERE collection = ${'chats'}
      AND (
        COALESCE((data->>'lastVisitorAt')::bigint, 0) > 0
        OR COALESCE(data->>'visitorPhone', '') <> ''
        OR COALESCE(data->>'visitorEmail', '') <> ''
        OR COALESCE((data->>'lastSeenAt')::bigint, 0) > ${recent}
      )`;
  return rows.map((row) => row.data);
}

export async function listChatMessages(chatId) {
  const rows = await db().sql`SELECT data FROM site_documents
    WHERE collection = ${'messages'} AND data->>'chatId' = ${String(chatId)}
    ORDER BY (data->>'createdAt')::bigint ASC`;
  return rows.map((row) => row.data);
}

export async function listAnalyticsEvents(from, to) {
  const rows = await db().sql`SELECT data FROM site_documents
    WHERE collection = ${'analytics-events'}
      AND (data->>'createdAt')::bigint >= ${from}
      AND (data->>'createdAt')::bigint <= ${to}`;
  return rows.map((row) => row.data);
}

export async function getCatalog() {
  const marker = await getDocument('catalog-meta', 'initialized');
  if (!marker) {
    for (const item of catalogDefaults) {
      await db().sql`INSERT INTO site_documents (collection, id, data)
        VALUES (${'catalog-products'}, ${String(item.id)}, ${JSON.stringify(item)}::jsonb)
        ON CONFLICT (collection, id) DO NOTHING`;
    }
    await putDocument('catalog-meta', 'initialized', { at: Date.now() });
  }
  return listDocuments('catalog-products');
}

export function defaultSettings() { return defaults.settings; }
