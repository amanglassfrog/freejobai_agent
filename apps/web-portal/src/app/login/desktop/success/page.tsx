'use client';

import React from 'react';

export default function DesktopBridgeSuccessPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center p-6">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm w-full border border-gray-100">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">Connected!</h1>
                <p className="text-gray-600 mb-6">
                    You've successfully signed in to the desktop app. You can now close this tab and return to FreeJobAI.
                </p>
                <button
                    onClick={() => {
                        fetch('/api/auth/token')
                            .then(res => res.json())
                            .then(data => {
                                if (data.token) window.location.href = `freejobai://auth?token=${data.token}`;
                            });
                    }}
                    className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition mb-3"
                >
                    Launch App
                </button>
                <button
                    onClick={() => window.close()}
                    className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition"
                >
                    Close Window
                </button>
            </div>
        </div>
    );
}
