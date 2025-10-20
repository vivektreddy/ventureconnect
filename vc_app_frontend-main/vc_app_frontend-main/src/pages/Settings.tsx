import { PageBase } from "../components/page/PageBase";
import { PageHeader } from "../components/page/PageHeader";
import { TagManager } from "../components/TagManager";
import { DealCardEditor } from "../components/DealCardEditor";
import { UserManagement } from "../components/UserManagement";
import { useState } from "react";
import { Plug } from "lucide-react";

export const Settings = ({ isDarkMode, setIsDarkMode }: { isDarkMode: boolean, setIsDarkMode: (isDarkMode: boolean) => void }) => {
    const [activeSection, setActiveSection] = useState<'preferences' | 'tags' | 'deal-cards' | 'users' | 'integrations'>('preferences');

    return (
        <PageBase isDarkMode={isDarkMode}>
            <PageHeader isDarkMode={isDarkMode} title="Settings"/>
            
            {/* Navigation Tabs */}
            <div className={`border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="max-w-6xl mx-auto px-8">
                    <nav className="flex space-x-8">
                        <button
                            onClick={() => setActiveSection('preferences')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeSection === 'preferences'
                                    ? isDarkMode
                                        ? 'border-blue-500 text-blue-400'
                                        : 'border-blue-500 text-blue-600'
                                    : isDarkMode
                                    ? 'border-transparent text-gray-400 hover:text-gray-300'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Preferences
                        </button>
                        <button
                            onClick={() => setActiveSection('tags')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeSection === 'tags'
                                    ? isDarkMode
                                        ? 'border-blue-500 text-blue-400'
                                        : 'border-blue-500 text-blue-600'
                                    : isDarkMode
                                    ? 'border-transparent text-gray-400 hover:text-gray-300'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Tag Management
                        </button>
                        <button
                            onClick={() => setActiveSection('deal-cards')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeSection === 'deal-cards'
                                    ? isDarkMode
                                        ? 'border-blue-500 text-blue-400'
                                        : 'border-blue-500 text-blue-600'
                                    : isDarkMode
                                    ? 'border-transparent text-gray-400 hover:text-gray-300'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Deal Card Editor
                        </button>
                        <button
                            onClick={() => setActiveSection('users')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeSection === 'users'
                                    ? isDarkMode
                                        ? 'border-blue-500 text-blue-400'
                                        : 'border-blue-500 text-blue-600'
                                    : isDarkMode
                                    ? 'border-transparent text-gray-400 hover:text-gray-300'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            User Management
                        </button>
                        <button
                            onClick={() => setActiveSection('integrations')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeSection === 'integrations'
                                    ? isDarkMode
                                        ? 'border-blue-500 text-blue-400'
                                        : 'border-blue-500 text-blue-600'
                                    : isDarkMode
                                    ? 'border-transparent text-gray-400 hover:text-gray-300'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Integrations
                        </button>
                    </nav>
                </div>
            </div>

            {/* Content Sections */}
            {activeSection === 'preferences' && (
                <div className={`min-h-screen p-8 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
                    <div className="max-w-2xl mx-auto">
                        <h3 className="text-2xl font-bold mb-8">Preferences</h3>
                        
                        <div className={`p-6 rounded-lg shadow-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold">Appearance</h2>
                                    <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                        Toggle between light and dark mode
                                    </p>
                                </div>
                                <button 
                                    onClick={() => setIsDarkMode(!isDarkMode)}
                                    className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                                            : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                                    }`}
                                >
                                    {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeSection === 'tags' && (
                                  <TagManager 
                    isDarkMode={isDarkMode}
                />
            )}

            {activeSection === 'deal-cards' && (
                <DealCardEditor 
                    isDarkMode={isDarkMode}
                />
            )}

            {activeSection === 'users' && (
                <UserManagement isDarkMode={isDarkMode} />
            )}

            {activeSection === 'integrations' && (
                <div className={`p-6 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
                    <div className="max-w-7xl mx-auto">
                        <div className="mb-8">
                            <h2 className="text-3xl font-bold mb-2">Integration & Plugin Management</h2>
                            <p className={`text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                Connect third-party services and manage custom plugins to extend your workflow
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className={`p-6 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} hover:shadow-lg transition-shadow`}>
                                <div className="flex items-center gap-3 mb-4">
                                    <Plug size={24} className="text-blue-500" />
                                    <h3 className="font-semibold text-lg">Available Integrations</h3>
                                </div>
                                <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    Browse and connect to third-party services like Slack, Notion, PitchBook, and more.
                                </p>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                                        <span className="text-sm">Slack - Connected</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                                        <span className="text-sm">Notion - Connected</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
                                        <span className="text-sm">PitchBook - Available</span>
                                    </div>
                                </div>
                            </div>
                            <div className={`p-6 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} hover:shadow-lg transition-shadow`}>
                                <div className="flex items-center gap-3 mb-4">
                                    <Plug size={24} className="text-purple-500" />
                                    <h3 className="font-semibold text-lg">Connection Management</h3>
                                </div>
                                <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    Manage API keys, tokens, and connection settings for your integrations.
                                </p>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">API Keys</span>
                                        <span className="text-sm text-green-500">3 active</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Webhooks</span>
                                        <span className="text-sm text-blue-500">2 configured</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Sync Status</span>
                                        <span className="text-sm text-green-500">Active</span>
                                    </div>
                                </div>
                            </div>
                            <div className={`p-6 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} hover:shadow-lg transition-shadow`}>
                                <div className="flex items-center gap-3 mb-4">
                                    <Plug size={24} className="text-orange-500" />
                                    <h3 className="font-semibold text-lg">Custom Plugins</h3>
                                </div>
                                <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    Upload and manage custom plugins to extend your workflow capabilities.
                                </p>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Active Plugins</span>
                                        <span className="text-sm text-green-500">2</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Pending Approval</span>
                                        <span className="text-sm text-yellow-500">1</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Storage Used</span>
                                        <span className="text-sm text-blue-500">2.4 MB</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-8 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <h3 className="font-semibold text-lg mb-2">Enterprise Features</h3>
                            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                Advanced integration management including custom plugin development, white-label solutions, and enterprise-grade security controls.
                            </p>
                            <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                Contact Sales
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </PageBase>
    )
}