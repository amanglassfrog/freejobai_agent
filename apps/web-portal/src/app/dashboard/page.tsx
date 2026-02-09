'use client';

import React from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';

export default function DashboardPage() {
    const { data: session } = useSession();

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
                <div className="p-6 border-b border-gray-100 flex items-center space-x-2">
                    <span className="text-xl font-bold tracking-tight text-gray-900">FreeJob<span className="text-blue-600">AI</span></span>
                </div>
                <nav className="flex-1 p-4 space-y-1">
                    <Link href="/dashboard" className="flex items-center space-x-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg font-medium">
                        <span>📊</span><span>Overview</span>
                    </Link>
                    <Link href="#" className="flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">
                        <span>📄</span><span>My Resumes</span>
                    </Link>
                    <Link href="#" className="flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">
                        <span>💼</span><span>Applications</span>
                    </Link>
                    <Link href="#" className="flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">
                        <span>⚙️</span><span>Settings</span>
                    </Link>
                </nav>
                <div className="p-4 border-t border-gray-100">
                    {!session ? (
                        <button
                            onClick={() => window.location.href = '/api/auth/desktop-handoff'}
                            className="w-full text-sm bg-blue-600 text-white hover:bg-blue-700 py-2 rounded-lg font-medium shadow-sm mb-2"
                        >
                            Connect Account
                        </button>
                    ) : (
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                {session.user?.name?.[0] || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{session.user?.name || 'User'}</p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="w-full text-sm text-red-600 hover:bg-red-50 py-2 rounded-lg font-medium"
                    >
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {session?.user?.name?.split(' ')[0]}!</h1>
                        <p className="text-gray-500">Here's what's happening with your job search today.</p>
                    </div>
                    <button className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition shadow-sm">
                        + New Application
                    </button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <StatsCard title="Active Applications" value="0" icon="🚀" color="blue" />
                    <StatsCard title="Interviews Scheduled" value="0" icon="📅" color="green" />
                    <StatsCard title="Resumes Tailored" value="0" icon="✨" color="purple" />
                </div>

                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 text-center">
                    <div className="max-w-md mx-auto py-12">
                        <div className="text-6xl mb-4">🔍</div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No active applications yet</h3>
                        <p className="text-gray-500 mb-6">Start by pasting a job description to tailor your resume.</p>
                        <button className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition">
                            Start Job Analysis
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}

function StatsCard({ title, value, icon, color }: { title: string, value: string, icon: string, color: string }) {
    const colorClasses = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-green-50 text-green-600',
        purple: 'bg-purple-50 text-purple-600',
    }[color] || 'bg-gray-50 text-gray-600';

    return (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${colorClasses}`}>
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
        </div>
    );
}
