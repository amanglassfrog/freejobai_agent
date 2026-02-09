import React, { useEffect, useState } from 'react';
/// <reference path="../../types.d.ts" />

interface Stats {
    activeApplications: number;
    tasksToday: number;
    credits: number;
}

// Local type interface
interface Stats {
    activeApplications: number;
    tasksToday: number;
    credits: number;
}

export const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<Stats>({ activeApplications: 0, tasksToday: 0, credits: 3 });
    const [userName, setUserName] = useState<string>('User');

    useEffect(() => {
        const fetchData = async () => {
            if (!window.electronAPI) return; // Guard clause

            const token = await window.electronAPI.getAuthToken();
            if (!token) {
                // If no token, maybe redirect to login or show login prompt
                setUserName("Guest");
                return;
            }

            try {
                // Fetch user data from the portal API using stored session token
                // We'll use the session endpoint as it returns user info
                if (token) {
                    const response = await fetch('http://localhost:3000/api/auth/session', {
                        headers: {
                            'Cookie': `next-auth.session-token=${token}`
                        }
                    });

                    if (response.ok) {
                        const sessionData = await response.json();
                        if (sessionData?.user?.name) {
                            setUserName(sessionData.user.name.split(' ')[0]); // First name
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to fetch user data:", error);
            }

            // Mock stats for now until we have a real stats API
            setStats({
                activeApplications: 12,
                tasksToday: 5,
                credits: 2
            });
        };

        fetchData();

        // Listen for new auth events (if user logs in while app is open)
        // window.electronAPI.onAuthSuccess((data) => { ... refetch ... })
    }, []);

    const handleOpenPortal = () => {
        // Open the full web portal for detailed management
        if (window.electronAPI) {
            window.electronAPI.openJobWindow('http://localhost:3000/dashboard');
        } else {
            window.open('http://localhost:3000/dashboard', '_blank');
        }
    };

    return (
        <div className="h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center draggable" style={{ WebkitAppRegion: 'drag' } as any}>
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">FJ</div>
                    <span className="font-semibold text-lg tracking-tight">FreeJob<span className="text-blue-600">AI</span></span>
                </div>
                <div className="no-drag flex items-center space-x-3" style={{ WebkitAppRegion: 'no-drag' } as any}>
                    <button
                        onClick={() => window.location.hash = 'jobs'}
                        className="text-sm px-3 py-1.5 rounded-lg hover:bg-gray-100 transition flex items-center space-x-1"
                    >
                        <span>🎯</span>
                        <span>Job Search</span>
                    </button>
                    <button
                        onClick={() => window.location.hash = 'vault'}
                        className="text-sm px-3 py-1.5 rounded-lg hover:bg-gray-100 transition flex items-center space-x-1"
                    >
                        <span>🔐</span>
                        <span>Vault</span>
                    </button>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">● Online</span>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-6 overflow-y-auto">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold mb-1">Good evening, {userName}.</h1>
                    <p className="text-gray-500 text-sm">You're making great progress. Here's your snapshot.</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <StatCard
                        label="Active Applications"
                        value={stats.activeApplications.toString()}
                        icon="🚀"
                        trend="+2 today"
                    />
                    <StatCard
                        label="Tasks for Today"
                        value={stats.tasksToday.toString()}
                        icon="yw-calendar"
                        color="orange"
                    />
                    <StatCard
                        label="Tailoring Credits"
                        value={stats.credits.toString() + "/3"}
                        icon="✨"
                        color="purple"
                    />
                </div>

                {/* Quick Actions */}
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <ActionTile
                        title="Analyze New Job"
                        desc="Paste a JD to get instant feedback."
                        icon="🔍"
                        onClick={() => console.log('Analyze clicked')}
                    />
                    <ActionTile
                        title="Update Resume"
                        desc="Upload a new version of your CV."
                        icon="📄"
                        onClick={() => console.log('Resume clicked')}
                    />
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-bold text-sm">Recent Activity</h3>
                        <button onClick={handleOpenPortal} className="text-xs text-blue-600 hover:text-blue-700 font-medium">View All in Portal &rarr;</button>
                    </div>
                    <div className="divide-y divide-gray-50">
                        <ActivityItem title="Applied to Senior Backend Engineer" company="TechCorp" time="2h ago" status="Applied" />
                        <ActivityItem title="Tailored Resume for Product Manager" company="StartUp Inc" time="5h ago" status="Draft" />
                    </div>
                </div>

                {/* Footer / Account */}
                <div className="text-center text-xs text-gray-400 mt-8 mb-4">
                    <button onClick={() => window.electronAPI?.logout()} className="hover:text-red-500 transition">
                        Sign Out
                    </button>
                    <span className="mx-2">•</span>
                    <span>FreeJobAI v1.0.0</span>
                </div>
            </main>
        </div>
    );
};

const StatCard = ({ label, value, icon, trend, color = 'blue' }: any) => (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-28">
        <div className="flex justify-between items-start">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-${color}-50 text-${color}-600 text-lg`}>
                {icon === 'yw-calendar' ? '📅' : icon}
            </div>
            {trend && <span className="text-[10px] bg-green-50 text-green-600 px-1.5 py-0.5 rounded font-medium">{trend}</span>}
        </div>
        <div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 font-medium">{label}</div>
        </div>
    </div>
);

const ActionTile = ({ title, desc, icon, onClick }: any) => (
    <button onClick={onClick} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:border-blue-300 hover:shadow-md transition text-left group">
        <div className="mb-3 text-2xl group-hover:scale-110 transition-transform origin-left">{icon}</div>
        <div className="font-bold text-gray-900 mb-1">{title}</div>
        <div className="text-xs text-gray-500 leading-relaxed">{desc}</div>
    </button>
);

const ActivityItem = ({ title, company, time, status }: any) => (
    <div className="px-6 py-3 flex justify-between items-center hover:bg-gray-50 transition cursor-default">
        <div>
            <div className="text-sm font-medium text-gray-900">{title}</div>
            <div className="text-xs text-gray-500">{company} • {time}</div>
        </div>
        <div className={`text-[10px] px-2 py-1 rounded-full font-bold ${status === 'Applied' ? 'bg-green-100 text-green-700' :
            status === 'Draft' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
            }`}>
            {status}
        </div>
    </div>
);
