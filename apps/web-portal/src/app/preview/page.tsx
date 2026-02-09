'use client';

import React, { useState, useEffect } from 'react';
import { ResumeUnderstanding } from '../../../../desktop/src/renderer/components/ResumeUnderstanding';
import { MatchAnalysis } from '../../../../desktop/src/renderer/components/MatchAnalysis';
import { ResumeTailoring } from '../../../../desktop/src/renderer/components/ResumeTailoring';
import { DesktopConnect } from '../components/DesktopConnect';
import { MOCK_RESUME_DATA, MOCK_MATCH_RESULT, MOCK_TAILORING_RESULT } from '../../../../../packages/antigravity/src/mock';

export default function DemoRunner() {
    const [step, setStep] = useState(1);
    const [history, setHistory] = useState<number[]>([]);
    const [tailorCount, setTailorCount] = useState(0);
    const [showPaywall, setShowPaywall] = useState(false);

    const next = () => {
        setHistory(prev => [...prev, step]);
        setStep(s => s + 1);
    };

    const back = () => {
        if (history.length > 0) {
            const prevStep = history[history.length - 1];
            setHistory(prev => prev.slice(0, -1));
            setStep(prevStep);
        } else {
            setStep(s => s - 1);
        }
    };

    const handleTailorRequest = () => {
        if (tailorCount >= 3) {
            setShowPaywall(true);
        } else {
            setTailorCount(prev => prev + 1);
            next();
        }
    };

    const renderStep = () => {
        if (showPaywall) {
            return (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 max-w-md mx-auto p-8 bg-blue-50 rounded-2xl border border-blue-100 shadow-xl">
                    <div className="text-4xl">💎</div>
                    <h2 className="text-2xl font-bold text-gray-800">You've used resume tailoring 3 times.</h2>
                    <p className="text-gray-600">Upgrade to continue refining applications with unlimited tailoring and version history.</p>
                    <div className="flex flex-col w-full space-y-3">
                        <button
                            onClick={() => alert('Redirecting to Stripe...')}
                            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 transition"
                        >
                            Continue with Pro ($19/mo)
                        </button>
                        <button
                            onClick={() => setShowPaywall(false)}
                            className="w-full py-2 text-gray-500 hover:text-gray-700 text-sm font-medium"
                        >
                            Not now
                        </button>
                    </div>
                    <p className="text-[10px] text-gray-400">Cancel anytime. FreeJobAI remains free for matching and parsing.</p>
                </div>
            );
        }

        switch (step) {
            case 1:
                return (
                    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
                        <h1 className="text-4xl font-bold">FreeJobAI</h1>
                        <div className="bg-blue-50 border border-blue-100 px-6 py-4 rounded-xl text-blue-800 text-sm flex items-center space-x-3">
                            <span className="text-xl">👋</span>
                            <p className="text-left font-medium italic">“Last time you were preparing an application for Senior Backend Engineer.”</p>
                        </div>
                        <p className="text-xl text-gray-600 italic">“Apply to jobs with clarity, not chaos.”</p>
                        <button
                            onClick={next}
                            className="px-8 py-3 bg-blue-600 text-white rounded-full font-bold shadow-lg hover:bg-blue-700 transition"
                        >
                            Resume your session
                        </button>
                        <p className="text-sm text-gray-400">FreeJobAI works with you. Nothing is sent without your approval.</p>
                    </div>
                );

            case 2:
                return (
                    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        <h2 className="text-xl font-semibold">Syncing your workspace...</h2>
                        <ul className="text-sm text-left space-y-2">
                            <li>✔ Profile</li>
                            <li>✔ Secure session</li>
                            <li>✔ Preferences</li>
                        </ul>
                        <button onClick={next} className="mt-8 text-blue-600 hover:underline">Continue &rarr;</button>
                    </div>
                );

            case 3:
                return (
                    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
                        <h2 className="text-2xl font-bold">Let's understand your profile.</h2>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 w-full max-w-md">
                            <p className="text-gray-500 mb-4">Upload your resume (PDF/DOCX)</p>
                            <button onClick={next} className="bg-gray-100 px-4 py-2 rounded border hover:bg-gray-200">
                                Select File (Mock)
                            </button>
                        </div>
                        <p className="text-xs text-gray-400 italic">We don't add or invent anything. Ever.</p>
                    </div>
                );

            case 4:
                return (
                    <ResumeUnderstanding
                        data={MOCK_RESUME_DATA}
                        onConfirm={next}
                        onEdit={() => alert('Edit mode')}
                        onRevert={back}
                    />
                );

            case 5:
                return (
                    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
                        <h2 className="text-2xl font-bold">Bring a Job</h2>
                        <div className="w-full max-w-md space-y-4">
                            <textarea
                                className="w-full h-40 p-4 border rounded shadow-inner text-sm"
                                placeholder="Paste job description here..."
                                defaultValue="Example: Senior Backend Engineer at TechCorp. Must have Node.js, Kubernetes, and 5+ years experience..."
                            ></textarea>
                            <button
                                onClick={next}
                                className="w-full py-3 bg-blue-600 text-white rounded font-bold"
                            >
                                Analyze Match
                            </button>
                        </div>
                    </div>
                );

            case 6:
                return (
                    <MatchAnalysis
                        result={MOCK_MATCH_RESULT}
                        onTailor={handleTailorRequest}
                        onSkip={back}
                        onRevert={back}
                    />
                );

            case 7:
                return (
                    <ResumeTailoring
                        originalText="Original Resume Content..."
                        tailoredText={MOCK_TAILORING_RESULT.tailored_text}
                        changes={MOCK_TAILORING_RESULT.changes}
                        confidenceNote={MOCK_TAILORING_RESULT.confidence_note}
                        isAlreadyAligned={MOCK_TAILORING_RESULT.is_already_aligned}
                        onAccept={next}
                        onReject={back}
                        onRevert={back}
                    />
                );

            case 8:
                return (
                    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 bg-green-50 p-12 rounded-xl">
                        <div className="text-6xl">🎯</div>
                        <h1 className="text-3xl font-bold text-green-800">Application Logged</h1>
                        <p className="text-green-700">You successfully applied for <strong>Senior Backend Engineer</strong> at <strong>TechCorp</strong>.</p>
                        <div className="flex space-x-4">
                            <button
                                onClick={() => setStep(1)}
                                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                            >
                                Apply for another
                            </button>
                            <button
                                onClick={() => window.location.href = '/dashboard'}
                                className="px-6 py-2 border border-green-600 text-green-600 rounded hover:bg-green-100"
                            >
                                Track in Dashboard
                            </button>
                        </div>
                    </div>
                );

            default:
                return <div>Step {step}</div>;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white border-b px-8 py-4 flex justify-between items-center bg-white sticky top-0 z-50">
                <div className="flex items-center space-x-6">
                    <span className="font-black text-xl tracking-tight">FreeJob<span className="text-blue-600">AI</span></span>
                    <DesktopConnect />
                </div>
                <div className="flex items-center space-x-4">
                    <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded">ORIENTATION MODE (STEP 10)</span>
                    {tailorCount > 0 && <span className="text-xs text-blue-600 font-bold">Tailoring: {tailorCount}/3 Free Used</span>}
                </div>
            </header>

            <main className="flex-grow container mx-auto px-4 py-12 flex items-center justify-center">
                {renderStep()}
            </main>

            <footer className="p-4 bg-white border-t flex justify-center space-x-8 text-xs text-gray-400">
                <span>Rule 1: Revert Anywhere</span>
                <span>Rule 2: Behavioral Monetization</span>
                <span>Rule 3: Transparency everywhere</span>
            </footer>
        </div>
    );
}
