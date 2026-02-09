import React from 'react';

export type Step = 'Profile' | 'Job' | 'Match' | 'Resume' | 'Apply';

interface ProgressIndicatorProps {
    currentStep: Step;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep }) => {
    const steps: Step[] = ['Profile', 'Job', 'Match', 'Resume', 'Apply'];

    return (
        <div className="flex items-center justify-center space-x-4 mb-8 text-sm font-medium">
            {steps.map((step, index) => {
                const isActive = step === currentStep;
                const isPast = steps.indexOf(currentStep) > index;

                return (
                    <React.Fragment key={step}>
                        <div className={`flex items-center space-x-2 ${isActive ? 'text-blue-600' : isPast ? 'text-green-600' : 'text-gray-400'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${isActive ? 'border-blue-600 bg-blue-50' : isPast ? 'border-green-600 bg-green-50' : 'border-gray-300'}`}>
                                {isPast ? '✓' : index + 1}
                            </div>
                            <span>{step}</span>
                        </div>
                        {index < steps.length - 1 && (
                            <div className={`w-8 h-px ${isPast ? 'bg-green-600' : 'bg-gray-300'}`} />
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
};
