import React from 'react';
import { ArrowDownIcon } from 'lucide-react';
interface FlowConnectionProps {
  label?: string;
  type?: 'straight' | 'decision';
}
const FlowConnection: React.FC<FlowConnectionProps> = ({
  label,
  type = 'straight'
}) => {
  return <div className="py-1 flex flex-col items-center justify-center">
      {label && <div className="text-xs text-gray-500 py-1 px-2 bg-gray-100 rounded-md mb-1">
          {label}
        </div>}
      <div className="h-8 flex items-center justify-center">
        <ArrowDownIcon size={20} className="text-gray-400" />
      </div>
    </div>;
};
export default FlowConnection;