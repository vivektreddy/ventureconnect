

export function PageBase({ isDarkMode, children }: { isDarkMode: boolean, children: React.ReactNode }) {


    return (
      <div className={`h-full overflow-auto ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-black'}`}>
        <div className="flex flex-col h-full">
              {children}
        </div>
      </div>
    );
  }