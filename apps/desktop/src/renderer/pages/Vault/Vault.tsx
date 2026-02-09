import React, { useEffect, useState } from 'react';

interface PortalCredential {
    id: string;
    portal: string;
    username: string;
    password: string;
    isActive: boolean;
}

const CredentialCard = ({ cred, onToggle, onDelete, onTest }: { cred: PortalCredential, onToggle: (id: string) => void, onDelete: (id: string) => void, onTest: (id: string) => void }) => (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between transition hover:shadow-md">
        <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${['email', 'Gmail', 'Outlook'].includes(cred.portal) ? 'bg-red-50' :
                cred.portal === 'naukri' ? 'bg-purple-50' :
                    cred.portal === 'linkedin' ? 'bg-blue-50' : 'bg-green-50'
                }`}>
                {['email', 'Gmail', 'Outlook'].includes(cred.portal) ? '📧' :
                    cred.portal === 'naukri' ? '💼' :
                        cred.portal === 'linkedin' ? '🔗' : '🎯'}
            </div>
            <div>
                <div className="font-bold text-gray-900 capitalize">{cred.portal}</div>
                <div className="text-sm text-gray-500">{cred.username}</div>
            </div>
        </div>
        <div className="flex items-center space-x-3">
            {['email', 'Gmail', 'Outlook'].includes(cred.portal) && (
                <button onClick={() => onTest(cred.id)} className="px-3 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition border border-blue-200">
                    Test
                </button>
            )}
            <button onClick={() => onToggle(cred.id)} className={`px-3 py-1 rounded-full text-xs font-medium ${cred.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {cred.isActive ? 'Active' : 'Inactive'}
            </button>
            <button onClick={() => onDelete(cred.id)} className="text-gray-400 hover:text-red-500 transition px-2">
                🗑️
            </button>
        </div>
    </div>
);

export const Vault: React.FC = () => {
    const [credentials, setCredentials] = useState<PortalCredential[]>([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newCred, setNewCred] = useState({ portal: 'naukri', username: '', password: '' });

    useEffect(() => {
        loadCredentials();
    }, []);

    const loadCredentials = async () => {
        if (window.electronAPI?.getVaultCredentials) {
            const creds = await window.electronAPI.getVaultCredentials();
            setCredentials(creds || []);
        }
    };

    const handleSave = async () => {
        if (!newCred.username || !newCred.password) {
            alert('Please fill all fields');
            return;
        }

        const credential: PortalCredential = {
            id: Date.now().toString(),
            portal: newCred.portal,
            username: newCred.username,
            password: newCred.password,
            isActive: true
        };

        if (window.electronAPI?.saveVaultCredential) {
            await window.electronAPI.saveVaultCredential(credential);
            await loadCredentials();
            setShowAddForm(false);
            setNewCred({ portal: 'naukri', username: '', password: '' });
        }
    };

    const handleDelete = async (id: string) => {
        if (window.electronAPI?.deleteVaultCredential) {
            await window.electronAPI.deleteVaultCredential(id);
            await loadCredentials();
        }
    };

    const handleToggle = async (id: string) => {
        if (window.electronAPI?.toggleVaultCredential) {
            await window.electronAPI.toggleVaultCredential(id);
            await loadCredentials();
        }
    };

    const handleTest = async (id: string) => {
        if (window.electronAPI?.testEmailConnection) {
            alert('Testing connection... please check your notification/alert.');
            const result = await window.electronAPI.testEmailConnection(id);
            alert(result.message);
        }
    };

    return (
        <div className="h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => window.location.hash = ''}
                        className="text-gray-600 hover:text-gray-900 transition"
                    >
                        ← Back
                    </button>
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">FJ</div>
                        <span className="font-semibold text-lg tracking-tight">FreeJob<span className="text-blue-600">AI</span></span>
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition flex items-center space-x-1"
                    >
                        <span>+ Add Account</span>
                    </button>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">● Secure</span>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-6 overflow-y-auto">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold mb-1">🔐 Credential Vault</h1>
                    <p className="text-gray-500 text-sm">Securely store your job portal credentials. All data is encrypted locally.</p>
                </div>

                {/* Add New Button Moved to Header */}

                {/* Add Form */}
                {showAddForm && (
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-6">
                        <h3 className="font-bold mb-4">Add New Portal</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Portal</label>
                                <select
                                    value={newCred.portal}
                                    onChange={(e) => setNewCred({ ...newCred, portal: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="naukri">Naukri.com</option>
                                    <option value="linkedin">LinkedIn</option>
                                    <option value="indeed">Indeed</option>
                                    <option value="monster">Monster</option>
                                    <optgroup label="Interview Tracking">
                                        <option value="email">Email (IMAP)</option>
                                        <option value="Gmail">Gmail</option>
                                        <option value="Outlook">Outlook</option>
                                    </optgroup>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Username/Email</label>
                                <input
                                    type="text"
                                    value={newCred.username}
                                    onChange={(e) => setNewCred({ ...newCred, username: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="your.email@example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                <input
                                    type="password"
                                    value={newCred.password}
                                    onChange={(e) => setNewCred({ ...newCred, password: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="••••••••"
                                />
                                {['email', 'Gmail', 'Outlook'].includes(newCred.portal) && (
                                    <p className="text-xs text-amber-600 mt-1">
                                        ⚠️ For Gmail/Outlook, please use an App Password (2FA), not your main login password.
                                    </p>
                                )}
                            </div>
                            <div className="flex space-x-3">
                                <button
                                    onClick={handleSave}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                                >
                                    Save
                                </button>
                                <button
                                    onClick={() => {
                                        setShowAddForm(false);
                                        setNewCred({ portal: 'naukri', username: '', password: '' });
                                    }}
                                    className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Credential Groups */}
                <div className="space-y-8">
                    {/* Job Portals */}
                    <div>
                        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Job Application Portals</h2>
                        <div className="space-y-3">
                            {credentials.filter(c => !['email', 'Gmail', 'Outlook'].includes(c.portal)).map(cred => (
                                <CredentialCard
                                    key={cred.id}
                                    cred={cred}
                                    onToggle={handleToggle}
                                    onDelete={handleDelete}
                                    onTest={handleTest}
                                />
                            ))}
                            {credentials.filter(c => !['email', 'Gmail', 'Outlook'].includes(c.portal)).length === 0 && (
                                <div className="text-gray-400 text-sm italic py-2">No job portals connected yet.</div>
                            )}
                        </div>
                    </div>

                    {/* Communication Channels */}
                    <div>
                        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Communication & Interviews</h2>
                        <div className="space-y-3">
                            {credentials.filter(c => ['email', 'Gmail', 'Outlook'].includes(c.portal)).map(cred => (
                                <CredentialCard
                                    key={cred.id}
                                    cred={cred}
                                    onToggle={handleToggle}
                                    onDelete={handleDelete}
                                    onTest={handleTest}
                                />
                            ))}
                            {credentials.filter(c => ['email', 'Gmail', 'Outlook'].includes(c.portal)).length === 0 && (
                                <div
                                    onClick={() => {
                                        setNewCred({ portal: 'Gmail', username: '', password: '' });
                                        setShowAddForm(true);
                                    }}
                                    className="cursor-pointer bg-blue-50/30 hover:bg-blue-50 transition p-4 rounded-lg border border-blue-200 border-dashed group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-100/50 rounded-full flex items-center justify-center text-xl transition group-hover:bg-blue-100">
                                            📧
                                        </div>
                                        <div>
                                            <p className="font-semibold text-blue-900 group-hover:text-blue-700">+ Connect your Email</p>
                                            <p className="text-xs text-blue-600/80 mt-0.5">Start tracking interview invites from Gmail/Outlook automatically.</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};
