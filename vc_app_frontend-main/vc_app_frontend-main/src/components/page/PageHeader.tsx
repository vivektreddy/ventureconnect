export function PageHeader({ isDarkMode, title, children }: { isDarkMode: boolean, title: string, children?: React.ReactNode }) {

return (
<div className={`flex justify-between items-center p-4 border-b min-h-[75px] ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
    <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h1>
    {children && (
        <div className="flex gap-2">
            {children}
        </div>
    )}
</div>
)
}