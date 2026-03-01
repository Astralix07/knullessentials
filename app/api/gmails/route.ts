import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/client';
import { gmails } from '@/db/schema';
import { asc } from 'drizzle-orm';

export async function GET() {
    try {
        const allGmails = await db.select().from(gmails).orderBy(asc(gmails.createdAt));
        return NextResponse.json(allGmails);
    } catch (err) {
        console.error('[GET /api/gmails]', err);
        return NextResponse.json({ error: 'Failed to fetch gmails' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        // Support bulk: body.emails is string[] OR single: body.email is string
        const emails: { email: string; label?: string }[] = [];

        if (Array.isArray(body.emails)) {
            // Bulk mode
            for (const e of body.emails) {
                const email = typeof e === 'string' ? e.trim() : e?.email?.trim();
                const label = typeof e === 'object' ? (e?.label?.trim() ?? '') : '';
                if (email) emails.push({ email, label });
            }
        } else if (body.email?.trim()) {
            emails.push({ email: body.email.trim(), label: body.label?.trim() ?? '' });
        }

        if (emails.length === 0) {
            return NextResponse.json({ error: 'No valid emails provided' }, { status: 400 });
        }

        const created = await db
            .insert(gmails)
            .values(emails)
            .onConflictDoNothing()
            .returning();

        return NextResponse.json(created, { status: 201 });
    } catch (err) {
        console.error('[POST /api/gmails]', err);
        return NextResponse.json({ error: 'Failed to create gmail(s)' }, { status: 500 });
    }
}
