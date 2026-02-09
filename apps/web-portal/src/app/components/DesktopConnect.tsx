'use client';

import React, { useState, useEffect } from 'react';

declare global {
    interface Window {
        electronAPI?: {
            openLoginBrowser: () => void;
            onAuthSuccess: (callback: (data: any) => void) => void;
        };
    }
}

export const DesktopConnect: React.FC = () => {
    const [status, setStatus] = useState<'idle' | 'connecting' | 'connected'>('idle');
    const [isElectron, setIsElectron] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined' && window.electronAPI) {
            setIsElectron(true);

            // Listen for auth success from the main process
            window.electronAPI.onAuthSuccess?.((data) => {
                console.log('Auth success received in renderer:', data);
                setStatus('connected');
            });
        }
    }, []);

    const handleLogin = () => {
        if (isElectron && window.electronAPI) {
            setStatus('connecting');
            window.electronAPI.openLoginBrowser();
        } else {
            // Browser behavior: Deep link to desktop
            setStatus('connecting');
            const mockToken = 'fj_live_' + Math.random().toString(36).substring(7);
            const deepLink = `freejobai://auth?token=${mockToken}`;
            window.location.href = deepLink;

            setTimeout(() => {
                setStatus('connected');
            }, 2000);
        }
    };

    return (
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between">
            <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
                <div>
                    <p className="text-sm font-bold text-gray-800">
                        {isElectron ? 'Account Status' : 'Desktop Assistant'}
                    </p>
                    <p className="text-xs text-gray-500">{status === 'connected' ? 'Active' : 'Not Connected'}</p>
                </div>
            </div>

            {status !== 'connected' && (
                <button
                    onClick={handleLogin}
                    className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition"
                >
                    {status === 'connecting' ? 'Connecting...' : (isElectron ? 'Login via Browser' : 'Connect Desktop')}
                </button>
            )}
        </div>
    );
};
