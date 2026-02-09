import { ProgressIndicator } from './ProgressIndicator';

interface ResumeUnderstandingProps {
    data: {
        primary_roles: string[];
        seniority_level: string;
        core_skills: { technical: string[]; functional: string[] };
        uncertainties?: string[];
    };
    onConfirm: () => void;
    onEdit: () => void;
    onRevert?: () => void;
}

export const ResumeUnderstanding: React.FC<ResumeUnderstandingProps> = ({ data, onConfirm, onEdit, onRevert }) => {
    const isConfidenceLow = data.uncertainties && data.uncertainties.length > 0;

    return (
        <div className="w-full max-w-lg mx-auto">
            <ProgressIndicator currentStep="Profile" />

            <div className="p-6 bg-white rounded-xl shadow-md space-y-4">
                <div className="flex justify-between items-start">
                    <h1 className="text-xl font-bold">We understand you as:</h1>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-1 rounded">
                        Based on your resume
                    </span>
                </div>

                <div className="space-y-2">
                    <p><strong>Likely Roles:</strong> {data.primary_roles.join(', ')}</p>
                    <p><strong>Experience Level:</strong> {data.seniority_level}</p>
                    <p><strong>Core Strengths:</strong> {data.core_skills.technical.join(', ')}</p>
                </div>

                {isConfidenceLow && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                        <p className="text-sm text-yellow-700">
                            <strong>Note:</strong> Some details were unclear in your resume. Please check:
                            {data.uncertainties?.join(', ')}
                        </p>
                    </div>
                )}

                <div className="flex justify-between items-center pt-4">
                    <div className="flex space-x-4">
                        <button
                            onClick={onConfirm}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Looks right → Continue
                        </button>
                        <button
                            onClick={onEdit}
                            className="text-gray-600 hover:underline text-sm"
                        >
                            Edit anything
                        </button>
                    </div>
                    {onRevert && (
                        <button onClick={onRevert} className="text-xs text-gray-400 hover:text-gray-600">
                            Revert
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
