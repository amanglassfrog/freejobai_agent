import React, { useEffect } from 'react';
/// <reference path="../types.d.ts" />

export const LoginGate: React.FC = () => {

    // Listen for auth success which might happen if the user logs in via browser
    useEffect(() => {
        window.electronAPI?.onAuthSuccess((data: any) => {
            console.log("Auth success detected in LoginGate", data);
            // Reload effectively re-mounts the App, checking the token again
            window.location.reload();
        });
    }, []);

    const handleConnect = () => {
        console.log('🔵 Connect Account button clicked');
        console.log('🔍 electronAPI available:', !!window.electronAPI);
        console.log('🔍 openLoginBrowser available:', !!window.electronAPI?.openLoginBrowser);

        if (window.electronAPI?.openLoginBrowser) {
            console.log('✅ Calling openLoginBrowser...');
            window.electronAPI.openLoginBrowser();
        } else {
            console.error('❌ electronAPI or openLoginBrowser not available');
        }
    };

    return (
        <div className="h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
            {/* Standard Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center draggable" style={{ WebkitAppRegion: 'drag' } as any}>
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">FJ</div>
                    <span className="font-semibold text-lg tracking-tight">FreeJob<span className="text-blue-600">AI</span></span>
                </div>
                <div className="no-drag" style={{ WebkitAppRegion: 'no-drag' } as any}>
                    {/* Primary Connect Button in Header */}
                    <button
                        onClick={handleConnect}
                        className="bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center shadow-sm"
                    >
                        Connect Account
                    </button>
                </div>
            </header>

            {/* Main Content - Welcome State */}
            <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className="max-w-md">
                    <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600 text-3xl">
                        👋
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 mb-3">Welcome to your Assistant</h1>
                    <p className="text-gray-500 mb-8 leading-relaxed">
                        FreeJobAI works in the background to help you tailor resumes and apply faster.
                        Connect your account to get started.
                    </p>

                    <div className="text-sm text-gray-400 bg-white px-4 py-2 rounded-full border border-gray-100 shadow-sm inline-block">
                        Waiting for connection...
                    </div>
                </div>
            </main>
        </div>
    );
};
