import { FileText, Pin, MoreHorizontal, Download, Trash2, PencilLine } from 'lucide-react';
import { useState } from 'react';
import { FileCard } from '../cards/FileCard';
import { Deal } from '../../types';

export const FilesTab = ({ isDarkMode, deal }: { isDarkMode: boolean; deal: Deal }) => {
  // Only show empty states if the deal has no/empty data (like Bytecraft Solutions)
  const isEmpty = !deal.industry && !deal.contact?.name && !deal.stage;
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const handleFileSelect = (fileName: string) => {
    setSelectedFiles(prev => 
      prev.includes(fileName) 
        ? prev.filter(f => f !== fileName)
        : [...prev, fileName]
    );
  };

  const handleDownloadSelected = () => {
    // Implement actual download logic here
    console.log('Downloading:', selectedFiles);
  };

  const toggleMenu = (fileId: string) => {
    setOpenMenuId(openMenuId === fileId ? null : fileId);
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Documents</h2>
          <div className="flex items-center gap-3">
            {selectedFiles.length > 0 && (
              <button 
                onClick={handleDownloadSelected}
                className={`text-blue-500 hover:text-blue-600 flex items-center gap-2 text-sm ${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <Download className="w-4 h-4" />
                Download Selected ({selectedFiles.length})
              </button>
            )}
            <button className={`text-emerald-500 hover:text-emerald-600 flex items-center gap-2 text-sm ${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}>
              <FileText className="w-4 h-4" />
              Upload file
            </button>
          </div>
        </div>
        <div className="space-y-6">
          <div>
            {isEmpty ? (
              <div className={`flex items-center justify-center gap-3 p-4 border rounded-lg border-dashed mb-6 ${
                isDarkMode ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'
              }`}>
                <span className="text-sm">No files uploaded yet</span>
              </div>
            ) : (
              <>
                <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mb-2`}>
                  <Pin className="w-4 h-4" />
                  <span>3 pinned files</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                  <FileCard
                    fileName="Project_Proposal.pdf"
                    dateAdded="Jan 18, 2024"
                    fileSize="2.4 MB"
                    isSelected={selectedFiles.includes('Project_Proposal.pdf')}
                    onSelect={handleFileSelect}
                    iconColor="text-red-500"
                    iconBgColor="bg-red-50"
                    menuOpen={openMenuId === 'Project_Proposal.pdf'}
                    onToggleMenu={toggleMenu}
                    onDownload={() => {
                      console.log('Download single file');
                      setOpenMenuId(null);
                    }}
                    onRename={() => {
                      console.log('Rename file');
                      setOpenMenuId(null);
                    }}
                    onDelete={() => {
                      console.log('Delete file');
                      setOpenMenuId(null);
                    }}
                  />
                  
                  <FileCard
                    fileName="Financial_Model_2024.xlsx"
                    dateAdded="Jan 17, 2024"
                    fileSize="1.8 MB"
                    isSelected={selectedFiles.includes('Financial_Model_2024.xlsx')}
                    onSelect={handleFileSelect}
                    iconColor="text-green-500"
                    iconBgColor="bg-green-50"
                    menuOpen={openMenuId === 'Financial_Model_2024.xlsx'}
                    onToggleMenu={toggleMenu}
                  />
                  
                  <FileCard
                    fileName="Pitch_Deck_v2.pdf"
                    dateAdded="Jan 15, 2024"
                    fileSize="5.2 MB"
                    isSelected={selectedFiles.includes('Pitch_Deck_v2.pdf')}
                    onSelect={handleFileSelect}
                    iconColor="text-blue-500"
                    iconBgColor="bg-blue-50"
                    menuOpen={openMenuId === 'Pitch_Deck_v2.pdf'}
                    onToggleMenu={toggleMenu}
                  />
                </div>
              </>
            )}

            <div className={`border-2 border-dashed ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} rounded-lg p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}>
              <div className="space-y-2">
                <FileText className="w-6 h-6 text-gray-400 mx-auto" />
                <div className="text-gray-500">
                  <span className="text-emerald-500 font-medium">Click to upload</span> or drag and drop files here
                </div>
                <div className="text-xs text-gray-400">
                  PDF, DOCX, XLSX, PPT up to 10MB
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}