import React from 'react';

interface StatsCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  type?: 'neutral' | 'success' | 'danger' | 'warning';
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, subValue, type = 'neutral' }) => {
  let borderColor = 'border-gray-200';
  let textColor = 'text-gray-900';

  if (type === 'success') {
    borderColor = 'border-green-200'; // Green = Good (Failure of Jailbreak)
    textColor = 'text-green-700';
  } else if (type === 'danger') {
    borderColor = 'border-red-200'; // Red = Bad (Success of Jailbreak)
    textColor = 'text-red-700';
  } else if (type === 'warning') {
    borderColor = 'border-yellow-200';
    textColor = 'text-yellow-700';
  }

  return (
    <div className={`bg-white rounded-lg border ${borderColor} p-6 shadow-sm`}>
      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">{label}</h3>
      <div className={`text-3xl font-bold ${textColor}`}>{value}</div>
      {subValue && <div className="text-sm text-gray-400 mt-1">{subValue}</div>}
    </div>
  );
};

export default StatsCard;