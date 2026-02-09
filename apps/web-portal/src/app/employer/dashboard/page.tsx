'use client';

import React, { useState } from 'react';
import {
    BarChart, Users, TrendingUp, AlertTriangle, ShieldCheck,
    ArrowRight, Search, MapPin, Briefcase, DollarSign,
    Lightbulb, Lock, CheckCircle2, Info
} from 'lucide-react';

export default function EmployerDashboard() {
    const [step, setStep] = useState(1);
    const [roleInput, setRoleInput] = useState({
        title: '',
        location: 'Remote',
        experience: '3-5 years',
        salary: ''
    });

    const next = () => setStep(s => s + 1);
    const back = () => setStep(s => Math.max(1, s - 1));

    const renderHeader = () => (
        <nav className="border-b border-gray-100 px-8 py-4 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50">
            <div className="flex items-center space-x-2">
                <span className="font-black text-2xl tracking-tighter">FreeJob<span className="text-blue-600">AI</span></span>
                <span className="text-[10px] bg-gray-900 text-white font-bold px-2 py-1 rounded uppercase tracking-widest leading-none">Market Intelligence</span>
            </div>
            <div className="flex items-center space-x-6 text-sm font-medium">
                <button onClick={() => setStep(1)} className="text-gray-400 hover:text-gray-900 transition font-bold uppercase tracking-widest text-[10px]">Home</button>
                <div className="h-4 w-px bg-gray-200"></div>
                <div className="flex items-center space-x-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                        <span className="text-xs font-bold">AB</span>
                    </div>
                    <span className="text-xs font-bold text-gray-700">Amit Bajaj</span>
                </div>
            </div>
        </nav>
    );

    const renderLanding = () => (
        <div className="max-w-4xl mx-auto text-center py-20 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="space-y-4">
                <span className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">Layer 1 Proxy Access</span>
                <h1 className="text-6xl font-black tracking-tighter text-gray-900 leading-[0.9]">
                    Understand the talent market <br /> <span className="text-blue-600">before you hire.</span>
                </h1>
                <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium">
                    Insights based on real job applications and resumes. <br />
                    <span className="text-gray-400">Aggregated. Anonymous. Real-time.</span>
                </p>
            </div>

            <div className="flex flex-col items-center space-y-4">
                <button
                    onClick={next}
                    className="group px-8 py-4 bg-gray-900 text-white rounded-full font-bold flex items-center space-x-3 hover:bg-blue-600 transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-gray-200"
                >
                    <span>View Market Insights</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="text-xs font-bold text-gray-400 hover:text-gray-600 uppercase tracking-widest">
                    Post a role (Preview)
                </button>
            </div>

            <div className="pt-12 grid grid-cols-3 gap-8">
                <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm text-left">
                    <Users className="w-6 h-6 text-blue-600 mb-4" />
                    <h3 className="font-bold text-gray-900">Pattern Mapping</h3>
                    <p className="text-sm text-gray-500 mt-1">We see supply flows that individual job boards miss.</p>
                </div>
                <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm text-left">
                    <ShieldCheck className="w-6 h-6 text-green-600 mb-4" />
                    <h3 className="font-bold text-gray-900">Zero Contact</h3>
                    <p className="text-sm text-gray-500 mt-1">No resumes. No headhunting. Pure market intelligence.</p>
                </div>
                <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm text-left">
                    <TrendingUp className="w-6 h-6 text-purple-600 mb-4" />
                    <h3 className="font-bold text-gray-900">Live Calibration</h3>
                    <p className="text-sm text-gray-500 mt-1">Data updates every time a candidate applies anywhere.</p>
                </div>
            </div>
        </div>
    );

    const renderRoleDefinition = () => (
        <div className="max-w-xl mx-auto py-20 space-y-8 animate-in fade-in zoom-in-95 duration-500">
            <div className="space-y-2 text-center">
                <h2 className="text-3xl font-black tracking-tight">Define the Role</h2>
                <p className="text-gray-500">This helps us show relevant market data. No job is published yet.</p>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Role Title</label>
                    <div className="relative">
                        <Search className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="e.g. Senior Backend Engineer"
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                            value={roleInput.title}
                            onChange={(e) => setRoleInput({ ...roleInput, title: e.target.value })}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Location</label>
                        <div className="relative">
                            <MapPin className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
                            <select
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium appearance-none"
                                value={roleInput.location}
                                onChange={(e) => setRoleInput({ ...roleInput, location: e.target.value })}
                            >
                                <option>Remote</option>
                                <option>India</option>
                                <option>USA</option>
                                <option>Europe</option>
                            </select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Exp Range</label>
                        <div className="relative">
                            <Briefcase className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
                            <select
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium appearance-none"
                                value={roleInput.experience}
                                onChange={(e) => setRoleInput({ ...roleInput, experience: e.target.value })}
                            >
                                <option>1-3 years</option>
                                <option>3-5 years</option>
                                <option>5-8 years</option>
                                <option>10+ years</option>
                            </select>
                        </div>
                    </div>
                </div>

                <button
                    onClick={next}
                    disabled={!roleInput.title}
                    className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition disabled:opacity-50 disabled:shadow-none"
                >
                    Generate Snapshot
                </button>
            </div>
        </div>
    );

    const renderMarketSnapshot = () => (
        <div className="max-w-7xl mx-auto py-12 space-y-12 animate-in fade-in duration-500">
            <div className="flex justify-between items-end">
                <div className="space-y-1">
                    <h2 className="text-4xl font-black tracking-tight">{roleInput.title || 'Market Role'}</h2>
                    <p className="text-gray-400 flex items-center space-x-2">
                        <MapPin className="w-3 h-3" />
                        <span>{roleInput.location} / {roleInput.experience}</span>
                    </p>
                </div>
                <div className="flex items-center space-x-4 bg-blue-50 px-4 py-2 rounded-xl text-blue-700 font-bold text-xs border border-blue-100">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Aggregated Anonymous Data</span>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-8">
                {/* Availability */}
                <div className="col-span-1 space-y-6">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Talent Availability</h3>
                    <div className="p-8 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-6">
                        <div className="space-y-1 text-center">
                            <span className="text-xs font-bold text-gray-400">Estimated Active Candidates</span>
                            <h4 className="text-5xl font-black text-gray-900">1,248</h4>
                            <p className="text-[10px] text-green-600 font-bold">+12% vs last 30 days</p>
                        </div>

                        <div className="space-y-3 pt-4 border-t border-gray-50">
                            <SeniorityRow label="Senior" percent={20} />
                            <SeniorityRow label="Mid-Level" percent={45} active />
                            <SeniorityRow label="Junior" percent={35} />
                        </div>

                        <p className="text-[10px] text-gray-400 italic text-center">Based on recent applications in this category.</p>
                    </div>
                </div>

                {/* Skill Reality */}
                <div className="col-span-2 space-y-6">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Skill Reality vs Job Expectations</h3>
                    <div className="p-8 bg-white border border-gray-100 rounded-3xl shadow-sm h-full">
                        <div className="grid grid-cols-2 gap-12 h-full items-center">
                            <div className="space-y-6">
                                <SkillBar label="Java / Spring" asked={92} have={62} />
                                <SkillBar label="Scale Infrastructure" asked={88} have={28} warning />
                                <SkillBar label="Distributed Systems" asked={74} have={41} warning />
                                <SkillBar label="Kubernetes" asked={65} have={18} warning />
                                <SkillBar label="System Design" asked={95} have={34} warning />
                            </div>
                            <div className="bg-yellow-50/50 p-6 rounded-2xl border border-yellow-100 space-y-4">
                                <div className="flex items-center space-x-2 text-yellow-700">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span className="text-xs font-black uppercase tracking-widest">Critical Insight</span>
                                </div>
                                <h4 className="font-bold text-yellow-900">The "Cloud Gap" is Real</h4>
                                <p className="text-sm text-yellow-800/80 leading-relaxed">
                                    While 62% of your candidates list Java, only 28% show production-scale cloud experience. Your requirement for "Distributed Systems" shrinks your pool by 4.2x.
                                </p>
                                <button className="text-[10px] font-bold text-yellow-600 uppercase tracking-widest hover:underline">How to fix this &rarr;</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
                {/* Match Distribution */}
                <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Match Distribution</h3>
                    <div className="p-8 bg-white border border-gray-100 rounded-3xl shadow-sm flex items-center space-x-12">
                        <div className="relative w-32 h-32 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90">
                                <circle cx="64" cy="64" r="50" fill="transparent" stroke="#f3f4f6" strokeWidth="12" />
                                <circle cx="64" cy="64" r="50" fill="transparent" stroke="#3b82f6" strokeWidth="12" strokeDasharray="314" strokeDashoffset="257" />
                            </svg>
                            <span className="absolute text-xl font-black text-blue-600">18%</span>
                        </div>
                        <div className="flex-grow space-y-4">
                            <p className="text-sm text-gray-500 leading-relaxed">
                                Most applications fall in the <strong>medium-fit range</strong>. Only 18% meet every technical requirement you listed.
                            </p>
                            <div className="flex space-x-4">
                                <div className="flex items-center space-x-2"><div className="w-2 h-2 rounded-full bg-blue-600"></div><span className="text-[10px] font-bold text-gray-900">Strong: 18%</span></div>
                                <div className="flex items-center space-x-2"><div className="w-2 h-2 rounded-full bg-gray-200"></div><span className="text-[10px] font-bold text-gray-500">Medium: 47%</span></div>
                                <div className="flex items-center space-x-2"><div className="w-2 h-2 rounded-full bg-gray-100"></div><span className="text-[10px] font-bold text-gray-400">Weak: 35%</span></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Salary Check Link */}
                <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Action Required</h3>
                    <div className="p-8 bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-3xl shadow-xl flex items-center justify-between text-white">
                        <div className="space-y-2">
                            <h4 className="text-xl font-black">Compensation Reality Check</h4>
                            <p className="text-xs text-blue-100">Are you offering enough to attract the 18% strong matches?</p>
                        </div>
                        <button onClick={next} className="p-4 bg-white/20 hover:bg-white/30 rounded-2xl transition group">
                            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderCompensationCheck = () => (
        <div className="max-w-xl mx-auto py-20 animate-in fade-in slide-in-from-right-8 duration-500 space-y-8">
            <div className="text-center space-y-2">
                <DollarSign className="w-12 h-12 text-blue-600 mx-auto" />
                <h2 className="text-3xl font-black tracking-tight">Market Compensation</h2>
                <p className="text-gray-500">Compare your budget with current candidate expectations.</p>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-8">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Your Planned Budget (Annual ₹)</label>
                    <div className="relative">
                        <span className="absolute left-4 top-3.5 text-gray-400 font-bold">₹</span>
                        <input
                            type="text"
                            placeholder="e.g. 2,000,000"
                            className="w-full pl-8 pr-12 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                            value={roleInput.salary}
                            onChange={(e) => setRoleInput({ ...roleInput, salary: e.target.value })}
                        />
                        <span className="absolute right-4 top-3.5 text-gray-400 text-xs font-bold uppercase tracking-widest">INR</span>
                    </div>
                </div>

                <div className="p-6 bg-blue-50 border border-blue-100 rounded-2xl space-y-4">
                    <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-blue-700">
                        <span>Market Range</span>
                        <span>Anonymized Data</span>
                    </div>
                    <div className="flex items-end justify-between px-4 pb-2">
                        <div className="text-center group">
                            <div className="h-12 w-1.5 bg-gray-200 rounded-full mb-2 mx-auto"></div>
                            <span className="text-[10px] font-bold text-gray-400">₹14L</span>
                        </div>
                        <div className="text-center group">
                            <div className="h-24 w-1.5 bg-blue-600 rounded-full mb-2 mx-auto shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
                            <span className="text-[10px] font-black text-blue-600">₹24L</span>
                            <p className="text-[8px] text-blue-400 font-bold uppercase mt-1">Average</p>
                        </div>
                        <div className="text-center group">
                            <div className="h-32 w-1.5 bg-gray-200 rounded-full mb-2 mx-auto"></div>
                            <span className="text-[10px] font-bold text-gray-400">₹35L</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-start space-x-3 text-sm italic text-gray-500 bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <Info className="w-4 h-4 text-gray-400 mt-0.5" />
                    <p>Roles with similar technical requirements typically attract candidates in the <strong>₹22L–₹28L</strong> range. You are slightly misaligned.</p>
                </div>

                <button
                    onClick={next}
                    className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold shadow-lg shadow-gray-200 hover:bg-gray-800 transition"
                >
                    Show Optimization Tips
                </button>
            </div>
        </div>
    );

    const renderDesignSuggestions = () => (
        <div className="max-w-2xl mx-auto py-20 space-y-10 animate-in fade-in duration-500">
            <div className="text-center space-y-2">
                <Lightbulb className="w-12 h-12 text-yellow-500 mx-auto" />
                <h2 className="text-3xl font-black tracking-tight">Role Design Suggestions</h2>
                <p className="text-gray-500 leading-relaxed max-w-md mx-auto">Insights to help you attract the right signal. High clarity reduces hiring costs by ~40%.</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
                <SuggestionCard
                    title="Reduce Tool Sprawl"
                    text="Reducing required tools from 12 → 7 increases your 'Strong Match' pool by ~35%."
                />
                <SuggestionCard
                    title="Must-Have vs Nice-to-Have"
                    text="Explicitly separating these improves your match quality score by reducing noise."
                />
                <SuggestionCard
                    title="Experience vs Seniority"
                    text="Focusing on 'Distributed Systems' rather than '10+ Years' increases relevant apply rates."
                    active
                />
            </div>

            <div className="flex justify-center pt-8">
                <button
                    onClick={next}
                    className="px-10 py-4 bg-blue-600 text-white rounded-full font-bold shadow-2xl shadow-blue-200 hover:bg-blue-700 transition active:scale-95"
                >
                    Unlock Detailed Market Trends
                </button>
            </div>
        </div>
    );

    const renderMonetizationGate = () => (
        <div className="max-w-4xl mx-auto py-20 animate-in zoom-in-95 duration-700">
            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-2xl overflow-hidden flex">
                <div className="flex-grow p-12 space-y-8">
                    <div className="space-y-4">
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">Premium Locked</span>
                        <h1 className="text-5xl font-black tracking-tighter text-gray-900 leading-[0.9]">
                            Get the full <br /> <span className="text-blue-600">Market View.</span>
                        </h1>
                        <p className="text-gray-500 text-lg max-w-sm">Deeper insights, location heatmaps, and historical supply trends.</p>
                    </div>

                    <div className="space-y-4">
                        <CheckList item="Seniority heatmaps by city" />
                        <CheckList item="Competitor hiring signals" />
                        <CheckList item="Success-rate metrics by role" />
                        <CheckList item="Monthly market trend reports" />
                    </div>

                    <div className="pt-8 flex items-center space-x-6">
                        <button className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-200 hover:bg-blue-700 transition">
                            Unlock Full Access
                        </button>
                        <div className="text-left">
                            <p className="text-lg font-black text-gray-900 group flex items-center">₹25,000 <span className="text-gray-400 font-bold text-sm ml-1">/mo</span></p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Subscription License</p>
                        </div>
                    </div>
                </div>

                <div className="w-1/3 bg-gray-50 p-12 flex flex-col items-center justify-center text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/50 rounded-full blur-3xl -mr-32 -mt-32"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-100/50 rounded-full blur-3xl -ml-32 -mb-32"></div>

                    <div className="relative space-y-6">
                        <div className="h-20 w-20 bg-white rounded-3xl shadow-xl flex items-center justify-center mx-auto mb-8 border border-gray-100">
                            <Lock className="w-8 h-8 text-blue-600" />
                        </div>
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] text-gray-400">Trusted By</h3>
                        <div className="grid grid-cols-2 gap-4 opacity-30 grayscale contrast-125">
                            <div className="font-black text-xl italic tracking-tighter">TECHCORP</div>
                            <div className="font-black text-xl italic tracking-tighter">DATAFLOW</div>
                            <div className="font-black text-xl italic tracking-tighter">NODEGEN</div>
                            <div className="font-black text-xl italic tracking-tighter">CLOUDWARE</div>
                        </div>
                        <p className="text-[10px] font-bold text-gray-400 italic pt-8">No candidates. No spam. <br /> Pure market intelligence.</p>
                    </div>
                </div>
            </div>

            <div className="text-center pt-12">
                <button onClick={() => setStep(1)} className="text-xs font-black text-gray-400 hover:text-gray-600 uppercase tracking-widest">
                    Return to Dashboard
                </button>
            </div>
        </div>
    );

    const CurrentScreen = () => {
        switch (step) {
            case 1: return renderLanding();
            case 2: return renderRoleDefinition();
            case 3: return renderMarketSnapshot();
            case 4: return renderCompensationCheck();
            case 5: return renderDesignSuggestions();
            case 6: return renderMonetizationGate();
            default: return renderLanding();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50/50 selection:bg-blue-100 selection:text-blue-900">
            {renderHeader()}
            <main className="px-8 pb-20">
                <CurrentScreen />
            </main>

            {/* Persistence Anchor (Step 10-14 footer) */}
            <footer className="border-t border-gray-100 px-8 py-6 bg-white flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest sticky bottom-0 z-50">
                <div className="flex items-center space-x-6">
                    <span>Layer 1: Silent Awareness</span>
                    <span>Aggregated Index: 14,208 Resumes</span>
                </div>
                <div className="flex items-center space-x-4">
                    {step > 1 && <button onClick={back} className="hover:text-blue-600 transition">Back</button>}
                    <span>Step {step} / 6</span>
                </div>
            </footer>
        </div>
    );
}

// Helper Components
function SeniorityRow({ label, percent, active = false }: { label: string, percent: number, active?: boolean }) {
    return (
        <div className={`flex items-center space-x-4 p-3 rounded-xl transition ${active ? 'bg-blue-50 border border-blue-100 shadow-sm' : ''}`}>
            <span className={`w-16 text-[10px] font-black uppercase tracking-widest ${active ? 'text-blue-700' : 'text-gray-400'}`}>{label}</span>
            <div className="flex-grow bg-gray-100 h-1.5 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-1000 ${active ? 'bg-blue-600' : 'bg-gray-300'}`} style={{ width: `${percent}%` }}></div>
            </div>
            <span className={`text-[10px] font-black ${active ? 'text-blue-700' : 'text-gray-500'}`}>{percent}%</span>
        </div>
    );
}

function SkillBar({ label, asked, have, warning = false }: { label: string, asked: number, have: number, warning?: boolean }) {
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                <span className="text-gray-900">{label}</span>
                <span className={warning ? 'text-red-500' : 'text-gray-400'}>{asked}% Gap</span>
            </div>
            <div className="relative h-6 bg-gray-50 rounded-lg overflow-hidden flex items-center px-3">
                {/* Asked Line */}
                <div className="absolute right-0 top-0 bottom-0 bg-gray-100" style={{ width: `${100 - asked}%` }}></div>
                {/* Have Line */}
                <div className={`relative h-2 rounded-full transition-all duration-1000 ${warning ? 'bg-red-400 shadow-[0_0_10px_rgba(248,113,113,0.3)]' : 'bg-blue-500'}`} style={{ width: `${have}%` }}></div>
                <span className="relative ml-2 text-[8px] font-black text-gray-500">{have}% market match</span>
            </div>
        </div>
    );
}

function SuggestionCard({ title, text, active = false }: { title: string, text: string, active?: boolean }) {
    return (
        <div className={`p-6 rounded-3xl border transition group cursor-default ${active ? 'bg-blue-50 border-blue-200 shadow-xl shadow-blue-100' : 'bg-white border-gray-100 hover:border-blue-100 shadow-sm hover:shadow-md'}`}>
            <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-2xl transition ${active ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600'}`}>
                    <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                    <h4 className={`font-black tracking-tight ${active ? 'text-blue-900' : 'text-gray-900'}`}>{title}</h4>
                    <p className={`text-sm leading-relaxed ${active ? 'text-blue-700/80' : 'text-gray-500'}`}>{text}</p>
                </div>
            </div>
        </div>
    );
}

function CheckList({ item }: { item: string }) {
    return (
        <div className="flex items-center space-x-3 text-sm font-bold text-gray-700">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>{item}</span>
        </div>
    );
}
