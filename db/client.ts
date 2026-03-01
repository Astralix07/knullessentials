import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';

const urlStr = process.env.TURSO_DATABASE_URL?.trim();
const tokenStr = process.env.TURSO_AUTH_TOKEN?.trim();

const client = createClient({
    url: (urlStr && urlStr !== 'undefined') ? urlStr : 'file:./local.db',
    authToken: (tokenStr && tokenStr !== 'undefined') ? tokenStr : '',
});

export const db = drizzle(client, { schema });
