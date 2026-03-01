import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/client';
import { apps } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const id = parseInt(params.id, 10);
        if (isNaN(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

        const body = await req.json();
        const { name, description, downloadUrl } = body;
        if (!name?.trim() || !downloadUrl?.trim()) {
            return NextResponse.json({ error: 'name and downloadUrl are required' }, { status: 400 });
        }

        const [updated] = await db
            .update(apps)
            .set({ name: name.trim(), description: description?.trim() ?? '', downloadUrl: downloadUrl.trim() })
            .where(eq(apps.id, id))
            .returning();

        if (!updated) return NextResponse.json({ error: 'App not found' }, { status: 404 });
        return NextResponse.json(updated);
    } catch (err) {
        console.error('[PUT /api/apps/:id]', err);
        return NextResponse.json({ error: 'Failed to update app' }, { status: 500 });
    }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const id = parseInt(params.id, 10);
        if (isNaN(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

        const [deleted] = await db.delete(apps).where(eq(apps.id, id)).returning();
        if (!deleted) return NextResponse.json({ error: 'App not found' }, { status: 404 });

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('[DELETE /api/apps/:id]', err);
        return NextResponse.json({ error: 'Failed to delete app' }, { status: 500 });
    }
}
