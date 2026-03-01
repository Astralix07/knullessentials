import { sql } from 'drizzle-orm';
import { integer, text, sqliteTable } from 'drizzle-orm/sqlite-core';

export const apps = sqliteTable('apps', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    downloadUrl: text('download_url').notNull(),
    createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

export const gmails = sqliteTable('gmails', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    email: text('email').notNull().unique(),
    label: text('label').notNull().default(''),
    createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

export const admin_users = sqliteTable('admin_users', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    password: text('password').notNull(),
});

export type App = typeof apps.$inferSelect;
export type NewApp = typeof apps.$inferInsert;
export type Gmail = typeof gmails.$inferSelect;
export type NewGmail = typeof gmails.$inferInsert;
export type AdminUser = typeof admin_users.$inferSelect;
