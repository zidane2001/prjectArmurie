import React from 'react';
import { ChevronRightIcon, ChevronDownIcon } from 'lucide-react';
interface FlowNodeProps {
  id: string;
  title: string;
  description: string[];
  stepNumber: number;
  type: 'start' | 'process' | 'decision' | 'end';
  actions?: {
    text: string;
    goto?: string;
  }[];
  expanded?: boolean;
  onToggle?: () => void;
}
const FlowNode: React.FC<FlowNodeProps> = ({
  id,
  title,
  description,
  stepNumber,
  type,
  actions = [],
  expanded = true,
  onToggle
}) => {
  // Define colors based on node type
  const getTypeStyles = () => {
    switch (type) {
      case 'start':
        return 'bg-green-50 border-green-300 text-green-700';
      case 'process':
        return 'bg-blue-50 border-blue-300 text-blue-700';
      case 'decision':
        return 'bg-amber-50 border-amber-300 text-amber-700';
      case 'end':
        return 'bg-purple-50 border-purple-300 text-purple-700';
      default:
        return 'bg-gray-50 border-gray-300 text-gray-700';
    }
  };
  return <div id={id} className={`relative rounded-lg border-2 ${getTypeStyles()} p-4 mb-4 shadow-sm transition-all duration-300`}>
      <div className="absolute -left-4 -top-4 w-8 h-8 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center text-sm font-bold text-gray-700">
        {stepNumber}
      </div>
      <div className="flex justify-between items-start">
        <h3 className="font-bold text-lg">{title}</h3>
        {onToggle && <button onClick={onToggle} className="text-gray-500 hover:text-gray-700 focus:outline-none" aria-label={expanded ? 'Réduire' : 'Développer'}>
            {expanded ? <ChevronDownIcon size={20} /> : <ChevronRightIcon size={20} />}
          </button>}
      </div>
      {expanded && <>
          <div className="mt-2 space-y-2">
            {description.map((desc, index) => <p key={index} className="text-sm">
                {desc}
              </p>)}
          </div>
          {actions.length > 0 && <div className="mt-4 pt-3 border-t border-gray-200">
              <p className="text-sm font-medium mb-2">Actions possibles:</p>
              <ul className="space-y-1">
                {actions.map((action, index) => <li key={index} className="text-sm flex items-center">
                    <ChevronRightIcon size={16} className="mr-1 flex-shrink-0" />
                    <span>{action.text}</span>
                    {action.goto && <span className="ml-1 text-xs text-gray-500">
                        (→ Étape {action.goto})
                      </span>}
                  </li>)}
              </ul>
            </div>}
        </>}
    </div>;
};
export default FlowNode;