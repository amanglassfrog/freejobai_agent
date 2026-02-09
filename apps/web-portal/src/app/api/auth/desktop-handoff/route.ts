import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function GET() {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('next-auth.session-token')?.value || cookieStore.get('__Secure-next-auth.session-token')?.value;

    if (!sessionToken) {
        return redirect('/login?callbackUrl=/api/auth/desktop-handoff');
    }

    // Deep Link Handoff with the actual active session token
    return redirect(`freejobai://auth?token=${sessionToken}`);
}
