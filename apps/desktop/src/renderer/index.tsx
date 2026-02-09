import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Dashboard } from './pages/Dashboard/Dashboard';
import { LoginGate } from './pages/LoginGate';
import { Vault } from './pages/Vault/Vault';
import { JobSearch } from './pages/JobSearch/JobSearch';
/// <reference path="./types.d.ts" />

const App = () => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
    const [currentPage, setCurrentPage] = useState<string>('dashboard');

    useEffect(() => {
        const checkAuth = async () => {
            if (window.electronAPI) {
                const token = await window.electronAPI.getAuthToken();
                setIsAuthenticated(!!token);
            } else {
                setIsAuthenticated(false);
            }
        };
        checkAuth();

        // Handle hash-based navigation
        const handleHashChange = () => {
            const hash = window.location.hash.replace('#', '');
            setCurrentPage(hash || 'dashboard');
        };

        window.addEventListener('hashchange', handleHashChange);
        handleHashChange();

        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    if (isAuthenticated === null) {
        return <div className="h-screen flex items-center justify-center bg-gray-50 text-gray-400">Loading...</div>;
    }

    if (!isAuthenticated) {
        return <LoginGate />;
    }

    // Render based on current page
    console.log('Native Desktop App - Current Page:', currentPage, 'Auth:', isAuthenticated);

    if (currentPage === 'vault') {
        return <Vault />;
    }

    if (currentPage === 'jobs') {
        return <JobSearch />;
    }

    return <Dashboard />;
};

// Add a console message to confirm native app loaded
console.log('🚀 FreeJobAI Native Desktop App Loaded');
console.log('Window location:', window.location.href);

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}
