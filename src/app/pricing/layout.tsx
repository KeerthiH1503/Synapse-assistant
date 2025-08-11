
'use client';

import { WorkflowProvider } from '@/context/workflow-context';

export default function PricingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <WorkflowProvider>
            {children}
        </WorkflowProvider>
    );
}
