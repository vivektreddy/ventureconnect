import { ConnectorDeal } from '../../data';
import { formatCurrency } from '../../utils/formatters';

export function ConnectorDealCard({ deal, type, isDarkMode }: { deal: ConnectorDeal; type: 'received' | 'sent'; isDarkMode?: boolean }) {
    return (
        <div className={`w-full p-6 rounded-lg shadow-lg ${
            isDarkMode 
                ? 'bg-gray-800 border border-gray-700' 
                : 'bg-white border border-gray-200'
        }`}>
            <div className="flex gap-6">
                {/* Left Column - Main Info */}
                <div className="flex-1">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className={`text-xl font-bold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {deal.company}
                            </h3>
                            <div className="flex items-center gap-2">
                                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    {deal.industry}
                                </span>
                                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>•</span>
                                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    {deal.location}
                                </span>
                            </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm ${
                            isDarkMode 
                                ? 'bg-green-900/30 text-green-300' 
                                : 'bg-green-100 text-green-800'
                        }`}>
                            {deal.stage}
                        </div>
                    </div>

                    <div className={`grid grid-cols-2 gap-4 p-4 rounded-lg ${
                        isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'
                    }`}>
                        <div>
                            <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Deal Amount</div>
                            <div className={`text-lg font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                                {formatCurrency(deal.amount)}
                            </div>
                        </div>
                        <div>
                            <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Date Shared</div>
                            <div className={`text-lg font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                                {new Date(deal.date).toLocaleDateString()}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Middle Column - Notes & Files */}
                <div className="flex-1 border-l border-r px-6 space-y-4">
                    <div>
                        <div className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Notes</div>
                        <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{deal.notes}</p>
                    </div>

                    <div>
                        <div className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Attached Files</div>
                        <div className="space-y-2">
                            {deal.files.map((file, index) => (
                                <div 
                                    key={index}
                                    className={`flex items-center gap-2 p-2 rounded ${
                                        isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'
                                    }`}
                                >
                                    <svg className={`w-4 h-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{file}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column - Contact & Actions */}
                <div className="flex-1">
                    <div className={`p-4 rounded-lg mb-4 ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                        <div className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Contact Information</div>
                        <div className="space-y-1">
                            <div className={`text-sm font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                                {deal.contact.name}
                            </div>
                            <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                {deal.contact.email}
                            </div>
                            <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                {deal.contact.vc}
                            </div>
                        </div>
                    </div>

                    {type === 'received' ? (
                        <div className="flex flex-col gap-2">
                            <button className={`w-full px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                isDarkMode 
                                    ? 'bg-green-900 hover:bg-green-800 text-white' 
                                    : 'bg-green-600 hover:bg-green-700 text-white'
                            }`}>
                                Accept
                            </button>
                            <button className={`w-full px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                isDarkMode 
                                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}>
                                Decline
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <button className={`w-full px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                isDarkMode 
                                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}>
                                Cancel Deal
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}