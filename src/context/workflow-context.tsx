'use client';

import { Tool } from '@/app/dashboard/page';
import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface WorkflowContextType {
  activeTool: Tool;
  setActiveTool: (tool: Tool) => void;
  stagedData: string | null;
  stageDataForTool: (data: string, targetTool: Tool) => void;
  consumeStagedData: () => void;
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  isPremium: boolean;
  setIsPremium: (isPremium: boolean) => void;
}

const WorkflowContext = createContext<WorkflowContextType | undefined>(undefined);

export const WorkflowProvider = ({ children }: { children: ReactNode }) => {
  const [activeTool, setActiveTool] = useState<Tool>('dashboard');
  const [stagedData, setStagedData] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('General');
  const [isPremium, setIsPremium] = useState<boolean>(false);

  const stageDataForTool = useCallback((data: string, targetTool: Tool) => {
    setStagedData(data);
    setActiveTool(targetTool);
  }, []);

  const consumeStagedData = useCallback(() => {
    setStagedData(null);
  }, []);

  return (
    <WorkflowContext.Provider value={{ 
        activeTool, 
        setActiveTool, 
        stagedData, 
        stageDataForTool, 
        consumeStagedData,
        activeCategory,
        setActiveCategory,
        isPremium,
        setIsPremium,
    }}>
      {children}
    </WorkflowContext.Provider>
  );
};

export const useWorkflow = (): WorkflowContextType => {
  const context = useContext(WorkflowContext);
  if (context === undefined) {
    throw new Error('useWorkflow must be used within a WorkflowProvider');
  }
  return context;
};
