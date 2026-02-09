'use client';

import React from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Globe, Lock } from 'lucide-react';

export default function LoginPage() {
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';
    const error = searchParams.get('error');

    const sansFont = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#f2f2f2',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: sansFont,
            padding: '24px'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '440px',
                backgroundColor: 'white',
                padding: '44px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ marginBottom: '24px' }}>
                    <span style={{ fontWeight: 800, fontSize: '24px', letterSpacing: '-0.05em', color: 'black' }}>
                        FreeJob<span style={{ color: '#0067b8' }}>AI</span>
                    </span>
                </div>

                <h1 style={{ fontSize: '24px', fontWeight: 600, margin: '0 0 8px 0', color: 'black' }}>Sign in</h1>
                <p style={{ fontSize: '15px', color: '#2b2b2b', marginBottom: '24px' }}>to continue to FreeJobAI</p>

                {error && (
                    <div style={{ padding: '12px', backgroundColor: '#fdf2f2', color: '#9b1c1c', fontSize: '14px', marginBottom: '16px', border: '1px solid #f8d7da' }}>
                        Authentication failed. Please try again.
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* Microsoft-style button */}
                    <button
                        onClick={() => signIn('google', { callbackUrl })}
                        style={{
                            padding: '10px',
                            backgroundColor: 'white',
                            border: '1px solid #8c8c8c',
                            color: '#2f2f2f',
                            fontSize: '15px',
                            fontWeight: 400,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '12px'
                        }}
                    >
                        <img src="https://www.google.com/favicon.ico" alt="Google" style={{ width: '16px', height: '16px' }} />
                        Sign in with Google
                    </button>

                    <button
                        onClick={() => signIn('github', { callbackUrl })}
                        style={{
                            padding: '10px',
                            backgroundColor: 'white',
                            border: '1px solid #8c8c8c',
                            color: '#2f2f2f',
                            fontSize: '15px',
                            fontWeight: 400,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '12px'
                        }}
                    >
                        <img src="https://github.com/favicon.ico" alt="GitHub" style={{ width: '16px', height: '16px' }} />
                        Sign in with GitHub
                    </button>
                </div>

                <div style={{ marginTop: '32px', fontSize: '13px', color: '#616161' }}>
                    No account? <span
                        onClick={() => signIn('google', { callbackUrl })}
                        style={{ color: '#0067b8', cursor: 'pointer' }}
                    >
                        Create one!
                    </span>
                </div>

                <div style={{ marginTop: '12px', fontSize: '13px', color: '#0067b8', cursor: 'pointer' }}>
                    Can't access your account?
                </div>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', gap: '24px', fontSize: '12px', color: '#616161' }}>
                <span style={{ cursor: 'pointer' }}>Terms of use</span>
                <span style={{ cursor: 'pointer' }}>Privacy & cookies</span>
                <span>...</span>
            </div>
        </div>
    );
}
