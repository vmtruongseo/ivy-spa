import { Metadata } from 'next';
import WorkflowBuilder from '@/modules/automation/components/WorkflowBuilder';

export const metadata: Metadata = {
  title: 'Create New Workflow | IVY Automation',
  description: 'Create and configure automated workflows for your spa business',
};

export default function NewWorkflowPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Workflow</h1>
          <p className="mt-2 text-gray-600">
            Build automated workflows to streamline your spa operations and customer experience.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <WorkflowBuilder />
        </div>
      </div>
    </div>
  );
}