import React, { useState, useEffect } from 'react';
import { Check, X, Loader2, Archive, ArrowRight, MessageSquare, Mail } from 'lucide-react';
import styles from './RoboCheck.module.css';

interface CheckItem {
    label: string;
    value: string;
    status: 'pending' | 'processing' | 'success' | 'error';
}

interface RoboCheckProps {
    location: string;
    lowerInvestmentRange: number;
    upperInvestmentRange: number;
    industry: string;
    amount: number;
    onRecommendationsUpdate?: (recommendations: {
        nextStep: string;
        lastAction: string;
        allChecksSuccessful: boolean;
        failedChecks: number;
    }) => void;
    showUI?: boolean;
}

const RoboCheck = ({ location, lowerInvestmentRange, upperInvestmentRange, industry, amount, onRecommendationsUpdate, showUI = true }: RoboCheckProps) => {
    const [checks, setChecks] = useState<CheckItem[]>([
        { label: 'Location', value: location, status: 'pending' },
        { label: 'Investment Range', value: `$${lowerInvestmentRange.toLocaleString()} - $${upperInvestmentRange.toLocaleString()}`, status: 'pending' },
        { label: 'Industry', value: industry, status: 'pending' }
    ]);

    const [isComplete, setIsComplete] = useState(false);

    // Simulate processing sequence
    useEffect(() => {
        const processChecks = async () => {
            for (let i = 0; i < checks.length; i++) {
                // Start processing current check
                setChecks(prev => prev.map((check, idx) => 
                    idx === i ? { ...check, status: 'processing' } : check
                ));

                // Simulate intensive computation
                await new Promise(resolve => setTimeout(resolve, 2000));

                // Actual validation logic
                setChecks(prev => prev.map((check, idx) => {
                    if (idx === i) {
                        let isValid = false;
                        switch (check.label) {
                            case 'Location':
                                isValid = check.value.toLowerCase().includes('usa') || 
                                         check.value.toLowerCase().includes('united states') ||
                                         check.value.toLowerCase().includes('california') ||
                                         check.value.toLowerCase().includes('new york') ||
                                         check.value.toLowerCase().includes('texas') ||
                                         check.value.toLowerCase().includes('massachusetts');
                                break;
                            case 'Investment Range':
                                isValid = amount >= lowerInvestmentRange && amount <= upperInvestmentRange;
                                break;
                            case 'Industry':
                                isValid = check.value !== '';
                                break;
                        }
                        return { ...check, status: isValid ? 'success' : 'error' };
                    }
                    return check;
                }));

                // Wait before starting next check
                await new Promise(resolve => setTimeout(resolve, 500));

                // If this is the last check, set complete
                if (i === checks.length - 1) {
                    setIsComplete(true);
                }
            }
        };

        processChecks();
    }, [amount, checks.length]);

    // Separate useEffect to handle recommendations update when complete
    useEffect(() => {
        if (isComplete && onRecommendationsUpdate) {
            const allChecksSuccessful = checks.every(check => check.status === 'success');
            const failedChecks = checks.filter(check => check.status === 'error').length;
            
            let nextStep = '';
            let lastAction = 'Ran investment checker';
            
            if (allChecksSuccessful) {
                nextStep = 'Move to Initial Screening';
            } else if (failedChecks === 1) {
                nextStep = 'Manual Review';
            } else {
                nextStep = 'Archive Deal';
            }
            
            onRecommendationsUpdate({
                nextStep,
                lastAction,
                allChecksSuccessful,
                failedChecks
            });
        }
    }, [isComplete, checks, onRecommendationsUpdate]);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'processing':
                return <Loader2 className="w-5 h-5 animate-spin text-yellow-500" />;
            case 'success':
                return <Check className="w-5 h-5 text-emerald-500" />;
            case 'error':
                return <X className="w-5 h-5 text-red-500" />;
            default:
                return <div className="w-5 h-5" />;
        }
    };

    const allChecksSuccessful = checks.every(check => check.status === 'success');

    // If showUI is false, don't render the UI
    if (!showUI) {
        return null;
    }

    return (
        <div className="flex flex-col gap-6 p-6 bg-white rounded-xl shadow-lg">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Investment Checker</h1>
            </div>

            <div className="space-y-8">
                {checks.map((check, index) => (
                    <div key={check.label} className="relative">
                        {/* Connecting Line */}
                        {index < checks.length - 1 && (
                            <div className="absolute left-[17px] top-[32px] w-[2px] h-[calc(100%+32px)] bg-gray-200">
                                {/* Animated processing line */}
                                {check.status === 'processing' && (
                                    <div 
                                        className={`absolute top-0 left-0 w-full bg-yellow-500 ${styles.animatePulseyellow}`}
                                        style={{ height: '100%' }}
                                    />
                                )}
                                {/* Success/Error line */}
                                {check.status === 'success' && (
                                    <div className="absolute top-0 left-0 w-full h-full bg-emerald-500 transition-all duration-500" />
                                )}
                                {check.status === 'error' && (
                                    <div className="absolute top-0 left-0 w-full h-full bg-red-500 transition-all duration-500" />
                                )}
                            </div>
                        )}

                        {/* Check Item */}
                        <div className="relative flex items-start gap-4">
                            {/* Status Circle */}
                            <div className={`
                                flex items-center justify-center w-9 h-9 rounded-full border-2
                                ${check.status === 'processing' ? 'border-yellow-500 bg-yellow-50' :
                                  check.status === 'success' ? 'border-emerald-500 bg-emerald-50' :
                                  check.status === 'error' ? 'border-red-500 bg-red-50' :
                                  'border-gray-200 bg-gray-50'}
                                transition-all duration-300
                            `}>
                                {getStatusIcon(check.status)}
                            </div>

                            {/* Content */}
                            <div className="flex-1 pt-1">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-medium text-gray-900">{check.label}</h3>
                                    <span className={`
                                        text-sm
                                        ${check.status === 'processing' ? 'text-yellow-500' :
                                          check.status === 'success' ? 'text-emerald-500' :
                                          check.status === 'error' ? 'text-red-500' :
                                          'text-gray-500'}
                                    `}>
                                        {check.status === 'processing' ? 'Evaluating...' :
                                         check.status === 'success' ? 'Approved' :
                                         check.status === 'error' ? 'Not Met' : 'Pending'}
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-gray-500">{check.value}</p>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Recommendation Section */}
                {isComplete && (
                    <div className="pt-6 mt-6 border-t border-gray-200">
                        <div className="flex flex-col gap-4">
                            <h3 className="text-lg font-semibold text-gray-900">Recommendation</h3>
                            <p className="text-sm text-gray-600">
                                {allChecksSuccessful 
                                    ? "All criteria have been met. This deal is ready for initial screening."
                                    : checks.filter(check => check.status === 'error').length === 1
                                    ? "One criterion was not met. This deal should be manually reviewed."
                                    : "Some criteria were not met. Consider archiving this deal."}
                            </p>
                            <div className="flex flex-wrap gap-3">
                                {allChecksSuccessful ? (
                                    <>
                                        <button 
                                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                                            onClick={() => {}}
                                        >
                                            Move to Initial Screening
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                        <button 
                                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                                            onClick={() => {}}
                                        >
                                            Message Founder
                                            <MessageSquare className="w-4 h-4" />
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        {checks.filter(check => check.status === 'error').length === 1 ? (
                                            <>
                                                <button 
                                                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                                                    onClick={() => {}}
                                                >
                                                    Move to Initial Screening
                                                    <ArrowRight className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-lg hover:bg-yellow-700 transition-colors"
                                                    onClick={() => {}}
                                                >
                                                    Archive Deal
                                                    <Archive className="w-4 h-4" />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button 
                                                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-lg hover:bg-yellow-700 transition-colors"
                                                    onClick={() => {}}
                                                >
                                                    Archive Deal
                                                    <Archive className="w-4 h-4" />
                                                </button>
                                                {checks.filter(check => check.status === 'error').length >= 2 && (
                                                    <button 
                                                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-lg hover:bg-yellow-700 transition-colors"
                                                        onClick={() => {}}
                                                    >
                                                        Send Pass Note
                                                        <Mail className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RoboCheck;