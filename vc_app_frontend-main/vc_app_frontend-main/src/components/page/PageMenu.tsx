import { Search } from "lucide-react"

export function PageMenu({ isDarkMode, children, searchPlaceholder }: { isDarkMode: boolean, children?: React.ReactNode, searchPlaceholder: string }) {
    return (
        <div className={`flex justify-between items-center h-[60px] px-6 border-b bg-opacity-50 backdrop-blur-sm ${isDarkMode ? 'border-gray-700/50' : 'border-gray-200'}`}>
            <div className="flex items-center gap-4 flex-1">
                <div className="relative w-64">
                    <input 
                        type="text" 
                        placeholder={searchPlaceholder} 
                        className={`w-full px-4 py-2 pr-10 rounded-lg border ${
                            isDarkMode 
                                ? 'bg-gray-700 border-gray-600 focus:border-gray-500' 
                                : 'bg-gray-50 border-gray-200 focus:border-gray-300'
                        } focus:outline-none`}
                    />
                    <Search className="absolute right-3 top-2.5 text-gray-400" />
                </div>
                <div className="flex gap-3">
                    {children}
                </div>
            </div>
        </div>
    )
}