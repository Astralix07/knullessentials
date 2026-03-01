import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/client';
import { admin_users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: NextRequest) {
    try {
        const { password } = await req.json();

        if (!password) {
            return NextResponse.json({ error: 'Password required' }, { status: 400 });
        }

        const [admin] = await db.select().from(admin_users).limit(1);

        // Fallback if no admin user is in DB for some reason
        const correctPassword = admin ? admin.password : 'Knull@123';

        if (password === correctPassword) {
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    } catch (err) {
        console.error('[POST /api/auth]', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
