'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function DesktopBridgePage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    React.useEffect(() => {
        if (status === 'authenticated' && session?.user) {
            // In a real app, generate a secure short-lived token
            // Fetch the secure token and trigger handoff
            fetch('/api/auth/token')
                .then(res => res.json())
                .then(data => {
                    if (data.token) {
                        const deepLink = `freejobai://auth?token=${data.token}`;
                        window.location.href = deepLink;

                        // Show retry button
                        const retryElement = document.getElementById('retry-container');
                        if (retryElement) retryElement.style.display = 'block';

                        // After delay, redirect to success
                        setTimeout(() => {
                            router.push('/login/desktop/success');
                        }, 5000);
                    } else {
                        console.error('No token found');
                    }
                })
                .catch(err => console.error('Failed to get token', err));
        } else if (status === 'unauthenticated') {
            router.push('/login?callbackUrl=/login/desktop');
        }
    }, [status, session, router]);

    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
        }}>
            <div style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 600, color: '#0067b8' }}>Connecting to FreeJobAI Desktop...</h1>
                <p style={{ color: '#616161' }}>Please wait while we securely link your account.</p>

                <div id="retry-container" style={{ display: 'none', marginTop: '24px' }}>
                    <p style={{ marginBottom: '12px' }}>If the app didn't open automatically:</p>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#0067b8',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Click here to launch App
                    </button>
                    <div style={{ marginTop: '12px', fontSize: '12px', color: '#666' }}>
                        Ensure the Desktop App is installed and running.
                    </div>
                </div>

                <div style={{ marginTop: '24px' }}>
                    {/* Simple Spinner */}
                    <div style={{
                        width: '40px',
                        height: '40px',
                        border: '4px solid #f3f3f3',
                        borderTop: '4px solid #0067b8',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto'
                    }}></div>
                </div>
            </div>
            <style jsx global>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
