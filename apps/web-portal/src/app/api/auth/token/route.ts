import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest) {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('next-auth.session-token')?.value || cookieStore.get('__Secure-next-auth.session-token')?.value;

    if (!sessionToken) {
        return NextResponse.json({ error: 'No session token' }, { status: 401 });
    }

    return NextResponse.json({ token: sessionToken });
}
