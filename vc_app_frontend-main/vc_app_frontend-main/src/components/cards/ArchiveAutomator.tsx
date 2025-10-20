import React, { useState, useCallback } from 'react';

interface AutomationSettings {
    startDate: string;
    scheduleType: 'now' | 'recurring';
    recurringSchedule?: {
        frequency: 'daily' | 'weekly' | 'monthly';
        time: string;
        dayOfWeek?: number;
        dayOfMonth?: number;
    };
}

interface CleanupSettings {
    removeOldDeals: boolean;
    mergeDuplicates: boolean;
    removeOrphaned: boolean;
}

export function ArchiveAutomator({ 
  isDarkMode, 
  activeTab: parentActiveTab, 
  onTabChange,
  onRemoveOldDeals,
  onUpdateDeals
}: { 
  isDarkMode: boolean;
  activeTab?: 'automate' | 'cleanup';
  onTabChange?: (tab: 'automate' | 'cleanup') => void;
  onRemoveOldDeals?: () => void;
  onUpdateDeals?: (dealIds: string[]) => void;
}) {
    const [automationSettings, setAutomationSettings] = useState<AutomationSettings>({
        startDate: new Date().toISOString().split('T')[0],
        scheduleType: 'now'
    });
    
    const [cleanupSettings, setCleanupSettings] = useState<CleanupSettings>({
        removeOldDeals: true,
        mergeDuplicates: true,
        removeOrphaned: true
    });
    
    const [isRunning, setIsRunning] = useState(false);
    const [localActiveTab, setLocalActiveTab] = useState<'automate' | 'cleanup'>('automate');
    const activeTab = parentActiveTab ?? localActiveTab;
    
    const handleTabChange = (tab: 'automate' | 'cleanup') => {
        if (onTabChange) {
            onTabChange(tab);
        } else {
            setLocalActiveTab(tab);
        }
    };
    const [progress, setProgress] = useState(0);

    const handleAutomationSubmit = useCallback(async () => {
        setIsRunning(true);
        setProgress(0);
        
        // Simulate progress updates
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsRunning(false);
                    
                    // After loading completes, update some deals if callback is provided
                    if (onUpdateDeals) {
                        // Simulate updating a few random deals from the monitoring section
                        const dealIdsToUpdate = ['archive-monitor-2', 'archive-monitor-4', 'archive-monitor-1'];
                        onUpdateDeals(dealIdsToUpdate);
                    }
                    
                    return 0;
                }
                return prev + 10;
            });
        }, 300);
    }, [onUpdateDeals]);

    const handleCleanup = useCallback(async () => {
        setIsRunning(true);
        setProgress(0);
        
        // Simulate progress updates
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsRunning(false);
                    
                    // After loading completes, remove old deals if the setting is enabled
                    if (cleanupSettings.removeOldDeals && onRemoveOldDeals) {
                        onRemoveOldDeals();
                    }
                    
                    return 0;
                }
                return prev + 15;
            });
        }, 200);
    }, [cleanupSettings.removeOldDeals, onRemoveOldDeals]);

    const handleCleanupSettingChange = useCallback((setting: keyof CleanupSettings) => {
        setCleanupSettings(prev => ({
            ...prev,
            [setting]: !prev[setting]
        }));
    }, []);

    return (
        <div className="my-6">
            <div className="space-y-6">
                <div className={`rounded-xl border border-gray-200 shadow-sm overflow-hidden ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
                    {/* Tab Navigation */}
                    <div className={`flex border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                        <button
                            className={`flex-1 px-6 py-4 text-sm font-medium transition-all duration-200 ${
                                activeTab === 'automate' 
                                    ? `${isDarkMode ? 'text-blue-400' : 'text-blue-600'} ${isDarkMode ? 'bg-gray-700' : 'bg-blue-50'}` 
                                    : `${isDarkMode ? 'text-gray-400' : 'text-gray-600'} ${isDarkMode ? 'hover:text-gray-200 hover:bg-gray-600' : 'hover:text-gray-900 hover:bg-gray-50'}`
                            }`}
                            onClick={() => handleTabChange('automate')}
                        >
                            <div className="flex items-center justify-center space-x-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                <span>Smart Automation</span>
                            </div>
                        </button>
                        <button
                            className={`flex-1 px-6 py-4 text-sm font-medium transition-all duration-200 ${
                                activeTab === 'cleanup' 
                                    ? `${isDarkMode ? 'text-orange-400' : 'text-orange-600'} ${isDarkMode ? 'bg-gray-700' : 'bg-orange-50'}` 
                                    : `${isDarkMode ? 'text-gray-400' : 'text-gray-600'} ${isDarkMode ? 'hover:text-gray-200 hover:bg-gray-600' : 'hover:text-gray-900 hover:bg-gray-50'}`
                            }`}
                            onClick={() => handleTabChange('cleanup')}
                        >
                            <div className="flex items-center justify-center space-x-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                <span>Cleanup</span>
                            </div>
                        </button>
                    </div>
                    
                    {/* Tab Content */}
                    <div className="overflow-hidden">
                        <div className="transition-all duration-300 ease-in-out">
                            {activeTab === 'automate' && (
                                <div className="p-6 space-y-6">
                                    {/* Progress Bar */}
                                    {isRunning && (
                                        <div className="mb-4">
                                            <div className="flex justify-between text-sm text-gray-600 mb-2">
                                                <span>Processing...</span>
                                                <span>{progress}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                                                    style={{ width: `${progress}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Three Section Flow */}
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                        {/* Section 1: Data Source */}
                                        <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-5 border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'} transition-all duration-200 hover:shadow-md`}>
                                            <div className="flex items-center mb-4">
                                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <h4 className={`text-base font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>AI Refresh</h4>
                                                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>News & Updates</p>
                                                </div>
                                            </div>
                                            
                                            <div className="space-y-3">
                                                <div className="flex flex-wrap gap-2">
                                                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-md">
                                                        AI Search
                                                    </span>
                                                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-md">
                                                        Funding Rounds
                                                    </span>
                                                    <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-md">
                                                        Team Changes
                                                    </span>
                                                </div>
                                                <div className={`text-xs ${isDarkMode ? 'text-gray-400 bg-gray-800' : 'text-gray-500 bg-white'} rounded p-2 border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                                                    Automatically scans for relevant company updates and news
                                                </div>
                                            </div>
                                        </div>

                                        {/* Section 2: Date Range */}
                                        <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-5 border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'} transition-all duration-200 hover:shadow-md`}>
                                            <div className="flex items-center mb-4">
                                                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <h4 className={`text-base font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>Date Range</h4>
                                                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Process Period</p>
                                                </div>
                                            </div>
                                            
                                            <div className="space-y-3">
                                                <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    Process deals archived since
                                                </label>
                                                <input
                                                    type="date"
                                                    value={automationSettings.startDate}
                                                    onChange={(e) => setAutomationSettings({
                                                        ...automationSettings,
                                                        startDate: e.target.value
                                                    })}
                                                    className={`w-full px-3 py-2 border ${isDarkMode ? 'border-gray-600 bg-gray-800 text-gray-100' : 'border-gray-300 bg-white text-gray-900'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-colors`}
                                                />
                                                <div className={`text-xs ${isDarkMode ? 'text-gray-400 bg-gray-800' : 'text-gray-500 bg-white'} rounded p-2 border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                                                    Select the starting date for data processing
                                                </div>
                                            </div>
                                        </div>

                                        {/* Section 3: Schedule */}
                                        <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-5 border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'} transition-all duration-200 hover:shadow-md`}>
                                            <div className="flex items-center mb-4">
                                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <h4 className={`text-base font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>Schedule</h4>
                                                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Execution Timing</p>
                                                </div>
                                            </div>
                                            
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Execution Type</label>
                                                    <div className="flex space-x-4">
                                                        <label className="flex items-center">
                                                            <input
                                                                type="radio"
                                                                value="now"
                                                                checked={automationSettings.scheduleType === 'now'}
                                                                onChange={(e) => setAutomationSettings({
                                                                    ...automationSettings,
                                                                    scheduleType: e.target.value as 'now' | 'recurring'
                                                                })}
                                                                className="mr-2 text-blue-600 focus:ring-blue-500"
                                                            />
                                                            <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Run Now</span>
                                                        </label>
                                                        <label className="flex items-center">
                                                            <input
                                                                type="radio"
                                                                value="recurring"
                                                                checked={automationSettings.scheduleType === 'recurring'}
                                                                onChange={(e) => setAutomationSettings({
                                                                    ...automationSettings,
                                                                    scheduleType: e.target.value as 'now' | 'recurring'
                                                                })}
                                                                className="mr-2 text-blue-600 focus:ring-blue-500"
                                                            />
                                                            <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Recurring</span>
                                                        </label>
                                                    </div>
                                                </div>

                                                {automationSettings.scheduleType === 'recurring' && (
                                                    <div className="grid grid-cols-3 gap-3">
                                                        <div>
                                                            <select
                                                                value={automationSettings.recurringSchedule?.frequency || 'daily'}
                                                                onChange={(e) => setAutomationSettings({
                                                                    ...automationSettings,
                                                                    recurringSchedule: {
                                                                        frequency: e.target.value as 'daily' | 'weekly' | 'monthly',
                                                                        time: automationSettings.recurringSchedule?.time || '09:00',
                                                                        dayOfWeek: automationSettings.recurringSchedule?.dayOfWeek,
                                                                        dayOfMonth: automationSettings.recurringSchedule?.dayOfMonth
                                                                    }
                                                                })}
                                                                className={`w-full px-3 py-2 border ${isDarkMode ? 'border-gray-600 bg-gray-800 text-gray-100' : 'border-gray-300 bg-white text-gray-900'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-colors`}
                                                            >
                                                                <option value="daily">Daily</option>
                                                                <option value="weekly">Weekly</option>
                                                                <option value="monthly">Monthly</option>
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <input
                                                                type="time"
                                                                value={automationSettings.recurringSchedule?.time || '09:00'}
                                                                onChange={(e) => setAutomationSettings({
                                                                    ...automationSettings,
                                                                    recurringSchedule: {
                                                                        frequency: automationSettings.recurringSchedule?.frequency || 'daily',
                                                                        time: e.target.value,
                                                                        dayOfWeek: automationSettings.recurringSchedule?.dayOfWeek,
                                                                        dayOfMonth: automationSettings.recurringSchedule?.dayOfMonth
                                                                    }
                                                                })}
                                                                className={`w-full px-3 py-2 border ${isDarkMode ? 'border-gray-600 bg-gray-800 text-gray-100' : 'border-gray-300 bg-white text-gray-900'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-colors`}
                                                            />
                                                        </div>
                                                        <div>
                                                            {automationSettings.recurringSchedule?.frequency === 'weekly' ? (
                                                                <select
                                                                    value={automationSettings.recurringSchedule?.dayOfWeek || 1}
                                                                    onChange={(e) => setAutomationSettings({
                                                                        ...automationSettings,
                                                                        recurringSchedule: {
                                                                            frequency: automationSettings.recurringSchedule?.frequency || 'daily',
                                                                            time: automationSettings.recurringSchedule?.time || '09:00',
                                                                            dayOfWeek: parseInt(e.target.value),
                                                                            dayOfMonth: automationSettings.recurringSchedule?.dayOfMonth
                                                                        }
                                                                    })}
                                                                    className={`w-full px-3 py-2 border ${isDarkMode ? 'border-gray-600 bg-gray-800 text-gray-100' : 'border-gray-300 bg-white text-gray-900'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-colors`}
                                                                >
                                                                    <option value={1}>Mon</option>
                                                                    <option value={2}>Tue</option>
                                                                    <option value={3}>Wed</option>
                                                                    <option value={4}>Thu</option>
                                                                    <option value={5}>Fri</option>
                                                                    <option value={6}>Sat</option>
                                                                    <option value={0}>Sun</option>
                                                                </select>
                                                            ) : automationSettings.recurringSchedule?.frequency === 'monthly' ? (
                                                                <select
                                                                    value={automationSettings.recurringSchedule?.dayOfMonth || 1}
                                                                    onChange={(e) => setAutomationSettings({
                                                                        ...automationSettings,
                                                                        recurringSchedule: {
                                                                            frequency: automationSettings.recurringSchedule?.frequency || 'daily',
                                                                            time: automationSettings.recurringSchedule?.time || '09:00',
                                                                            dayOfWeek: automationSettings.recurringSchedule?.dayOfWeek,
                                                                            dayOfMonth: parseInt(e.target.value)
                                                                        }
                                                                    })}
                                                                    className={`w-full px-3 py-2 border ${isDarkMode ? 'border-gray-600 bg-gray-800 text-gray-100' : 'border-gray-300 bg-white text-gray-900'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-colors`}
                                                                >
                                                                    {Array.from({length: 31}, (_, i) => i + 1).map(day => (
                                                                        <option key={day} value={day}>{day}</option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <div className={`w-full px-3 py-2 ${isDarkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-100 text-gray-500'} rounded-lg text-sm`}>
                                                                    Daily
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                <button
                                                    onClick={handleAutomationSubmit}
                                                    disabled={isRunning}
                                                    className={`w-full ${isDarkMode ? 'bg-gray-600 hover:bg-gray-700' : 'bg-blue-600 hover:bg-blue-700'} text-white py-2 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm font-medium transition-colors`}
                                                >
                                                    {isRunning ? (
                                                        <>
                                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                            </svg>
                                                            Running...
                                                        </>
                                                    ) : (
                                                        automationSettings.scheduleType === 'now' ? 'Run Automation Now' : 'Schedule Automation'
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            {activeTab === 'cleanup' && (
                                <div className="p-6 space-y-6">
                                    {/* Progress Bar */}
                                    {isRunning && (
                                        <div className="mb-4">
                                            <div className="flex justify-between text-sm text-gray-600 mb-2">
                                                <span>Cleaning up...</span>
                                                <span>{progress}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-orange-600 h-2 rounded-full transition-all duration-300 ease-out"
                                                    style={{ width: `${progress}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-center mb-4">
                                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                            <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </div>
                                        <div className="ml-3">
                                            <h3 className={`text-lg font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>Archive Cleanup</h3>
                                            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Remove outdated entries and optimize storage</p>
                                        </div>
                                    </div>

                                    <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-5 border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                                        <div className="space-y-4">
                                            <label className={`flex items-center p-3 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'} ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors cursor-pointer`}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={cleanupSettings.removeOldDeals}
                                                    onChange={() => handleCleanupSettingChange('removeOldDeals')}
                                                    className={`mr-3 ${isDarkMode ? 'text-orange-400' : 'text-orange-600'} focus:ring-orange-500`}
                                                />
                                                <div>
                                                    <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Remove deals archived &gt;3 years ago</span>
                                                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>Free up storage space by removing old entries</p>
                                                </div>
                                            </label>
                                            
                                            <label className={`flex items-center p-3 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'} ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors cursor-pointer`}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={cleanupSettings.mergeDuplicates}
                                                    onChange={() => handleCleanupSettingChange('mergeDuplicates')}
                                                    className={`mr-3 ${isDarkMode ? 'text-orange-400' : 'text-orange-600'} focus:ring-orange-500`}
                                                />
                                                <div>
                                                    <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Merge duplicate company entries</span>
                                                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>Consolidate duplicate records for better data quality</p>
                                                </div>
                                            </label>
                                            
                                            <label className={`flex items-center p-3 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'} ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors cursor-pointer`}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={cleanupSettings.removeOrphaned}
                                                    onChange={() => handleCleanupSettingChange('removeOrphaned')}
                                                    className={`mr-3 ${isDarkMode ? 'text-orange-400' : 'text-orange-600'} focus:ring-orange-500`}
                                                />
                                                <div>
                                                    <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Remove orphaned data and attachments</span>
                                                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>Clean up unused files and references</p>
                                                </div>
                                            </label>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleCleanup}
                                        disabled={isRunning}
                                        className={`w-full ${isDarkMode ? 'bg-gray-600 hover:bg-gray-700' : 'bg-orange-600 hover:bg-orange-700'} text-white py-2 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm font-medium transition-colors`}
                                    >
                                        {isRunning ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Running...
                                            </>
                                        ) : (
                                            'Start Cleanup'
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}