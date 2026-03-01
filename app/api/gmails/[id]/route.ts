import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/client';
import { gmails } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const id = parseInt(params.id, 10);
        if (isNaN(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

        const [deleted] = await db.delete(gmails).where(eq(gmails.id, id)).returning();
        if (!deleted) return NextResponse.json({ error: 'Gmail not found' }, { status: 404 });

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('[DELETE /api/gmails/:id]', err);
        return NextResponse.json({ error: 'Failed to delete gmail' }, { status: 500 });
    }
}
