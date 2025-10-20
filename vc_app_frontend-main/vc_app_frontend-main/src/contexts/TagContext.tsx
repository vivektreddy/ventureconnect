import React, { createContext, useContext, useState, useEffect } from 'react';
import { TagConfig, PipelineStage, TagCategory, CustomFieldDefinition, Column } from '../types';
import { defaultTagConfig, initialData } from '../data';

interface TagContextType {
  tagConfig: TagConfig;
  updateTagConfig: (config: TagConfig) => void;
  getIndustryOptions: () => string[];
  getFundingStageOptions: () => string[];
  getPipelineStages: () => PipelineStage[];
  getTagCategories: () => TagCategory[];
  getCustomFields: () => CustomFieldDefinition[];
  generateColumnsFromStages: () => Column[];
}

const TagContext = createContext<TagContextType | undefined>(undefined);

export function TagProvider({ children }: { children: React.ReactNode }) {
  const [tagConfig, setTagConfig] = useState<TagConfig>(() => {
    // Try to load from localStorage first, fallback to default
    const stored = localStorage.getItem('tagConfig');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        
        // Check if this is old data that needs migration
        const hasOldStages = parsed.pipelineStages?.some((stage: any) => 
          ['cold-inbound', 'warm-intro', 'initial-review', 'partner-meeting', 'dd-phase-1', 'dd-phase-2', 'investment-committee', 'term-sheet', 'closed'].includes(stage.id)
        );
        
        if (hasOldStages) {
          console.log('Migrating from old pipeline stages to match original kanban columns...');
          // Use fresh default config instead of migrating old mismatched stages
          return defaultTagConfig;
        }
        
        return {
          ...defaultTagConfig,
          ...parsed,
          // Ensure dates are properly parsed
          tagCategories: parsed.tagCategories?.map((cat: any) => ({
            ...cat,
            createdAt: new Date(cat.createdAt),
            updatedAt: new Date(cat.updatedAt),
            tags: cat.tags?.map((tag: any) => ({
              ...tag,
              createdAt: new Date(tag.createdAt)
            }))
          })) || defaultTagConfig.tagCategories,
          customFields: parsed.customFields?.map((field: any) => ({
            ...field,
            createdAt: new Date(field.createdAt),
            updatedAt: new Date(field.updatedAt)
          })) || defaultTagConfig.customFields,
          pipelineStages: parsed.pipelineStages?.map((stage: any) => ({
            ...stage,
            createdAt: new Date(stage.createdAt),
            updatedAt: new Date(stage.updatedAt)
          })) || defaultTagConfig.pipelineStages
        };
      } catch (error) {
        console.warn('Failed to parse stored tag config:', error);
        return defaultTagConfig;
      }
    }
    return defaultTagConfig;
  });

  // Save to localStorage whenever config changes
  useEffect(() => {
    localStorage.setItem('tagConfig', JSON.stringify(tagConfig));
  }, [tagConfig]);

  const updateTagConfig = (newConfig: TagConfig) => {
    setTagConfig(newConfig);
  };

  const getIndustryOptions = () => {
    // Get options from the "sectors" tag category instead of static array
    const sectorsCategory = tagConfig.tagCategories.find((cat: TagCategory) => cat.id === 'sectors');
    if (sectorsCategory && sectorsCategory.tags.length > 0) {
      return sectorsCategory.tags.map(tag => tag.name);
    }
    // Fallback to static options if no sectors category exists
    return tagConfig.industryOptions;
  };

  const getFundingStageOptions = () => {
    return tagConfig.fundingStages;
  };

  const getPipelineStages = () => {
    return tagConfig.pipelineStages.filter((stage: PipelineStage) => stage.isActive)
      .sort((a: PipelineStage, b: PipelineStage) => a.order - b.order);
  };

  const getTagCategories = () => {
    return tagConfig.tagCategories;
  };

  const getCustomFields = () => {
    return tagConfig.customFields;
  };

  // Generate kanban columns from pipeline stages
  const generateColumnsFromStages = () => {
    const stages = getPipelineStages();
    
    // Create columns based on pipeline stages
    const stageColumns: Column[] = stages.map(stage => ({
      id: stage.id,
      title: stage.name,
      deals: [],
      totalAmount: 0
    }));

    // Distribute existing deals across the new columns
    const allExistingDeals = initialData.flatMap(col => col.deals);
    
    // Map deals to stages based on their current stage/column
    stageColumns.forEach(column => {
      // Try to match deals by stage name or use some intelligent mapping
      const matchingDeals = allExistingDeals.filter(deal => {
        // If deal has a stage that matches the column name
        if (deal.stage && deal.stage.toLowerCase().includes(column.title.toLowerCase())) {
          return true;
        }
        
        // Map legacy column titles to new stages
        const originalColumn = initialData.find(col => col.deals.some(d => d.id === deal.id));
        if (originalColumn) {
          // Map legacy column names to new stage names (they should match exactly now)
          const legacyMapping: Record<string, string> = {
            'inbound': 'inbound',
            'initial-screening': 'initial-screening', 
            'fundamental-screening': 'fundamental-screening',
            'deep-dive': 'deep-dive',
            'sign-to-close': 'sign-to-close'
          };
          
          const mappedStageId = legacyMapping[originalColumn.id.toLowerCase()];
          return mappedStageId === column.id;
        }
        
        return false;
      });

      column.deals = matchingDeals.map(deal => ({ ...deal }));
      column.totalAmount = matchingDeals.reduce((sum, deal) => sum + (deal.amount || 0), 0);
    });

    // For any unmatched deals, put them in the first stage
    const assignedDealIds = new Set(stageColumns.flatMap(col => col.deals.map(d => d.id)));
    const unassignedDeals = allExistingDeals.filter(deal => !assignedDealIds.has(deal.id));
    
    if (unassignedDeals.length > 0 && stageColumns.length > 0) {
      stageColumns[0].deals.push(...unassignedDeals);
      stageColumns[0].totalAmount += unassignedDeals.reduce((sum, deal) => sum + (deal.amount || 0), 0);
    }

    return stageColumns;
  };

  const contextValue: TagContextType = {
    tagConfig,
    updateTagConfig,
    getIndustryOptions,
    getFundingStageOptions,
    getPipelineStages,
    getTagCategories,
    getCustomFields,
    generateColumnsFromStages
  };

  return (
    <TagContext.Provider value={contextValue}>
      {children}
    </TagContext.Provider>
  );
}

export function useTag() {
  const context = useContext(TagContext);
  if (context === undefined) {
    throw new Error('useTag must be used within a TagProvider');
  }
  return context;
} 