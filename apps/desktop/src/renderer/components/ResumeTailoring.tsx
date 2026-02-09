import { ProgressIndicator } from './ProgressIndicator';

interface ResumeTailoringProps {
    originalText: string;
    tailoredText: string;
    changes: string[];
    confidenceNote: string;
    isAlreadyAligned: boolean;
    onAccept: () => void;
    onReject: () => void;
    onRevert?: () => void;
}

export const ResumeTailoring: React.FC<ResumeTailoringProps> = ({
    originalText,
    tailoredText,
    changes,
    confidenceNote,
    isAlreadyAligned,
    onAccept,
    onReject,
    onRevert
}) => {
    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            <ProgressIndicator currentStep="Resume" />

            <div className="p-6 bg-white rounded-xl shadow-md space-y-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-xl font-bold">Resume Tailoring</h1>
                        {isAlreadyAligned ? (
                            <p className="text-green-600 font-medium">Your resume already aligns well with this job!</p>
                        ) : (
                            <p className="text-gray-500">I've adjusted the focus of your experience to better match the job description.</p>
                        )}
                    </div>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-1 rounded">
                        Based on your background
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <h2 className="font-semibold text-gray-700">Original</h2>
                        <div className="p-4 bg-gray-50 border rounded h-96 overflow-y-auto text-xs whitespace-pre-wrap">
                            {originalText}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h2 className="font-semibold text-blue-700">Tailored Version</h2>
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded h-96 overflow-y-auto text-xs whitespace-pre-wrap">
                            {tailoredText}
                        </div>
                    </div>
                </div>

                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <h2 className="font-semibold text-yellow-800 text-sm mb-2">What changed and why:</h2>
                    <ul className="list-disc list-inside text-xs text-yellow-900 space-y-1">
                        {changes.map((change, i) => (
                            <li key={i}>{change}</li>
                        ))}
                    </ul>
                    {confidenceNote && (
                        <p className="mt-2 text-xs font-medium text-yellow-700 italic">
                            Note: {confidenceNote}
                        </p>
                    )}
                </div>

                <div className="flex justify-between items-center pt-4 border-t">
                    <p className="text-xs text-gray-400 italic">No new skills or experience were added. Only existing content was reordered or rephrased.</p>
                    <div className="flex space-x-4">
                        <button
                            onClick={onReject}
                            className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50"
                        >
                            Keep original
                        </button>
                        <button
                            onClick={onAccept}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            Use this version
                        </button>
                        {onRevert && (
                            <button onClick={onRevert} className="text-xs text-gray-400 hover:text-gray-600">
                                Revert
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
