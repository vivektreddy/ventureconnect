import React from 'react';
import { Globe, Upload, FileText, X } from 'lucide-react';
import { Deal } from '../../types'; // TODO: Update this to match backend requirements
import { useTag } from '../../contexts/TagContext';
import { useKanbanData } from '../../contexts/KanbanDataContext';

interface AddDealModalProps {
  onClose: () => void;
  isDarkMode: boolean;
  isOpen: boolean;
  onCreateDeal: (deal: Deal, columnId: string) => void;
}

export const AddDealModal = ({ onClose, isDarkMode, isOpen, onCreateDeal }: AddDealModalProps) => {
    const [isAnimating, setIsAnimating] = React.useState(false);
    const { getIndustryOptions, getFundingStageOptions } = useTag();
    const { columns } = useKanbanData();
    const [formData, setFormData] = React.useState({
        companyName: '',
        website: '',
        description: '',
        one_liner: '',
        industry: '',
        location: '',
        funding_stage: 'pre_seed',
        business_model: '',
        traction_highlights: '',
        next_steps: '',
        status: 'Active',
        stage: columns.length > 0 ? columns[0].id : '',
        assignedMembers: [],
        founders: [],
        files: [] as { name: string; type: string; size: number }[]
    });
    const [isDragging, setIsDragging] = React.useState(false);

    // Add effect to trigger animation on mount
    React.useEffect(() => {
        requestAnimationFrame(() => {
            setIsAnimating(true);
        });
    }, []);

    // Update default stage when columns load
    React.useEffect(() => {
        if (columns.length > 0 && !formData.stage) {
            setFormData(prev => ({
                ...prev,
                stage: columns[0].id
            }));
        }
    }, [columns, formData.stage]);

    // Handle close with animation
    const handleClose = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            setIsAnimating(false);
            setTimeout(onClose, 200); // Wait for animation to complete
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validate required fields
        if (!formData.companyName.trim()) {
            return; // Don't submit if company name is empty
        }
        
        // Ensure website has proper protocol for API
        let websiteUrl = formData.website.trim();
        if (websiteUrl && !websiteUrl.startsWith('http://') && !websiteUrl.startsWith('https://')) {
            websiteUrl = 'https://' + websiteUrl;
        }

        // Find the selected column to get the stage name
        const selectedColumn = columns.find(col => col.id === formData.stage);
        
        // Create new deal object with all the new fields
        const newDeal: Deal = {
            id: `deal-${Date.now()}`, // Generate unique ID
            source: selectedColumn?.title || 'Unknown',
            title: formData.companyName.trim(),
            description: formData.description.trim(),
            one_liner: formData.one_liner.trim(),
            industry: formData.industry,
            location: formData.location.trim(),
            website: websiteUrl,
            funding_stage: formData.funding_stage,
            business_model: formData.business_model.trim(),
            traction_highlights: formData.traction_highlights.trim(),
            next_steps: formData.next_steps.trim(),
            contact: {
                name: 'Drew Hockstein',
                initials: 'DH',
                avatarColor: 'bg-blue-500'
            },
            metrics: [], // Empty like Bytecraft Solutions
            stage: selectedColumn?.title || 'Unknown', // Use selected stage name for consistency with API
            diligenceStage: selectedColumn?.title || 'Unknown', // Set diligence stage to match selected stage
            createdDate: new Date(), // Set to current time for new deals
            lastUpdated: new Date() // Set to current time
        };

        // Call the callback to add the deal
        onCreateDeal(newDeal, formData.stage);
        
        // Reset form and close modal
        setFormData({
            companyName: '',
            website: '',
            description: '',
            one_liner: '',
            industry: '',
            location: '',
            funding_stage: 'pre_seed',
            business_model: '',
            traction_highlights: '',
            next_steps: '',
            status: 'Active',
            stage: columns.length > 0 ? columns[0].id : '',
            assignedMembers: [],
            founders: [],
            files: []
        });
        
        setIsAnimating(false);
        setTimeout(onClose, 200);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        
        const droppedFiles = Array.from(e.dataTransfer.files);
        const newFiles = droppedFiles.map(file => ({
            name: file.name,
            type: file.type,
            size: file.size
        }));
        
        setFormData(prev => ({
            ...prev,
            files: [...prev.files, ...newFiles]
        }));
    };

    const removeFile = (index: number) => {
        setFormData(prev => ({
            ...prev,
            files: prev.files.filter((_, i) => i !== index)
        }));
    };

    if (!isOpen) return null;

    const isFormValid = formData.companyName.trim().length > 0 && formData.stage && columns.length > 0;

    return (
        <div 
            className={`fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center transition-opacity duration-200 ${
                isAnimating ? 'opacity-100' : 'opacity-0'
            } ${
                isDarkMode ? 'text-white' : 'text-gray-900'
            }`}
            onClick={handleClose}
        >
            <div 
                className={`relative bg-white rounded-xl shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] flex flex-col transition-all duration-200 ${
                    isAnimating ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                } ${
                    isDarkMode ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'
                }`}
                onClick={e => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={(e) => {
                        setIsAnimating(false);
                        setTimeout(onClose, 200);
                    }}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="p-6 flex-1 overflow-y-auto">
                    <h1 className="text-2xl font-bold mb-6">Add New Deal</h1>
                    
                    <form id="deal-form" onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Company Info */}
                        <div className="space-y-4">
                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Company Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    value={formData.companyName}
                                    onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                                    placeholder="Enter company name"
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Website
                                </label>
                                <div className={`flex items-center gap-2 border rounded-lg p-2 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 ${
                                    isDarkMode 
                                        ? 'bg-gray-700 border-gray-600' 
                                        : 'bg-white border-gray-300'
                                }`}>
                                    <Globe className={`w-4 h-4 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                                    <input
                                        type="url"
                                        className={`flex-1 outline-none bg-transparent ${
                                            isDarkMode ? 'text-gray-100' : 'text-gray-900'
                                        }`}
                                        value={formData.website}
                                        onChange={(e) => {
                                            let value = e.target.value;
                                            // Remove any existing protocol
                                            value = value.replace(/^(https?:\/\/)?(www\.)?/, '');
                                            // Add www. if not present
                                            if (value && !value.startsWith('www.')) {
                                                value = 'www.' + value;
                                            }
                                            setFormData({...formData, website: value});
                                        }}
                                        onBlur={(e) => {
                                            let value = e.target.value;
                                            if (value && !value.startsWith('https://')) {
                                                value = 'https://' + value;
                                                setFormData({...formData, website: value});
                                            }
                                        }}
                                        placeholder="www.example.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Description
                                </label>
                                <textarea
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    rows={3}
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    placeholder="Brief description of the company"
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    One-liner
                                </label>
                                <input
                                    type="text"
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    value={formData.one_liner}
                                    onChange={(e) => setFormData({...formData, one_liner: e.target.value})}
                                    placeholder="Revolutionary AI solution"
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Industry
                                </label>
                                <select
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    value={formData.industry}
                                    onChange={e => setFormData({ ...formData, industry: e.target.value })}
                                >
                                    <option value="">Select Industry</option>
                                    {getIndustryOptions().map((industry: string) => (
                                        <option key={industry} value={industry}>{industry}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Location
                                </label>
                                <input
                                    type="text"
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    value={formData.location}
                                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                                    placeholder="San Francisco, CA"
                                />
                            </div>
                        </div>

                        {/* Status, Stage, Funding Stage, and Business Model */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Status
                                </label>
                                <select 
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    value={formData.status}
                                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                                >
                                    <option>Active</option>
                                    <option>Backlogged</option>
                                    <option>Closed</option>
                                </select>
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Pipeline Stage
                                </label>
                                <select 
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    value={formData.stage}
                                    onChange={(e) => setFormData({...formData, stage: e.target.value})}
                                >
                                    {columns.length === 0 ? (
                                        <option value="">Loading stages...</option>
                                    ) : (
                                        columns.map(column => (
                                            <option key={column.id} value={column.id}>
                                                {column.title}
                                            </option>
                                        ))
                                    )}
                                </select>
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Funding Stage
                                </label>
                                <select 
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    value={formData.funding_stage}
                                    onChange={(e) => setFormData({...formData, funding_stage: e.target.value})}
                                >
                                    <option value="pre_seed">Pre-seed</option>
                                    <option value="seed">Seed</option>
                                    <option value="series_a">Series A</option>
                                    <option value="series_b">Series B</option>
                                    <option value="series_c_plus">Series C+</option>
                                    <option value="ipo">IPO</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Business Model
                                </label>
                                <input
                                    type="text"
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    value={formData.business_model}
                                    onChange={(e) => setFormData({...formData, business_model: e.target.value})}
                                    placeholder="SaaS, Marketplace, etc."
                                />
                            </div>
                        </div>

                        {/* Additional Information */}
                        <div className="space-y-4">
                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Traction Highlights
                                </label>
                                <textarea
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    rows={2}
                                    value={formData.traction_highlights}
                                    onChange={(e) => setFormData({...formData, traction_highlights: e.target.value})}
                                    placeholder="100+ beta users, $50k ARR, etc."
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-1 ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Next Steps
                                </label>
                                <input
                                    type="text"
                                    className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-gray-100' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                    value={formData.next_steps}
                                    onChange={(e) => setFormData({...formData, next_steps: e.target.value})}
                                    placeholder="Schedule demo, send deck, etc."
                                />
                            </div>
                        </div>

                        {/* File Upload Section */}
                        <div className="space-y-4">
                            <label className={`block text-sm font-medium mb-1 ${
                                isDarkMode ? 'text-gray-300' : 'text-gray-700'
                            }`}>
                                Upload Files
                            </label>
                            <div
                                className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
                                    isDragging 
                                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' 
                                        : isDarkMode 
                                            ? 'border-gray-600 hover:border-gray-500' 
                                            : 'border-gray-300 hover:border-gray-400'
                                }`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <Upload className={`w-8 h-8 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                                    <div className="text-center">
                                        <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                                            Drag and drop files here, or{' '}
                                            <button
                                                type="button"
                                                className="text-emerald-500 hover:text-emerald-600 font-medium"
                                                onClick={() => document.getElementById('file-upload')?.click()}
                                            >
                                                browse
                                            </button>
                                        </p>
                                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                            Supported files: PDF, DOC, DOCX, XLS, XLSX (max 10MB)
                                        </p>
                                    </div>
                                    <input
                                        id="file-upload"
                                        type="file"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => {
                                            const files = Array.from(e.target.files || []);
                                            const newFiles = files.map(file => ({
                                                name: file.name,
                                                type: file.type,
                                                size: file.size
                                            }));
                                            setFormData(prev => ({
                                                ...prev,
                                                files: [...prev.files, ...newFiles]
                                            }));
                                        }}
                                    />
                                </div>
                            </div>

                            {/* File List */}
                            {formData.files.length > 0 && (
                                <div className="space-y-2">
                                    {formData.files.map((file, index) => (
                                        <div
                                            key={index}
                                            className={`flex items-center justify-between p-2 rounded-lg ${
                                                isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2">
                                                <FileText className={`w-4 h-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                                                <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    {file.name}
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeFile(index)}
                                                className={`p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 ${
                                                    isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
                                                }`}
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </form>
                </div>

                {/* Footer with buttons - Outside scrollable area */}
                <div className={`p-6 pt-4 border-t flex gap-3 justify-end ${
                    isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
                }`}>
                    <button
                        type="button"
                        onClick={onClose}
                        className={`px-4 py-2 rounded-lg transition-colors focus:ring-2 focus:ring-emerald-500/20 focus:ring-offset-2 ${
                            isDarkMode 
                                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600 focus:ring-offset-gray-800' 
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-offset-white'
                        }`}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="deal-form"
                        disabled={!isFormValid}
                        className={`px-4 py-2 rounded-lg transition-colors focus:ring-2 focus:ring-emerald-500/20 focus:ring-offset-2 ${
                            isDarkMode ? 'focus:ring-offset-gray-800' : 'focus:ring-offset-white'
                        } ${
                            isFormValid
                                ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                        Create Deal
                    </button>
                </div>
            </div>
        </div>
    );
};