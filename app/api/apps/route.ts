import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/client';
import { apps } from '@/db/schema';
import { asc } from 'drizzle-orm';

export async function GET() {
    try {
        const allApps = await db.select().from(apps).orderBy(asc(apps.createdAt));
        return NextResponse.json(allApps);
    } catch (err) {
        console.error('[GET /api/apps]', err);
        return NextResponse.json({ error: 'Failed to fetch apps' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, description, downloadUrl } = body;

        if (!name?.trim() || !downloadUrl?.trim()) {
            return NextResponse.json({ error: 'name and downloadUrl are required' }, { status: 400 });
        }

        const [created] = await db
            .insert(apps)
            .values({ name: name.trim(), description: description?.trim() ?? '', downloadUrl: downloadUrl.trim() })
            .returning();

        return NextResponse.json(created, { status: 201 });
    } catch (err) {
        console.error('[POST /api/apps]', err);
        return NextResponse.json({ error: 'Failed to create app' }, { status: 500 });
    }
}
