import { useNavigate } from 'react-router-dom';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color: string;
  to?: string;
}

export default function MetricCard({ title, value, icon, trend, color, to }: MetricCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (to) navigate(to);
  };

  return (
    <div
      onClick={handleClick}
      onKeyDown={(e) => {
        if (to && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleClick();
        }
      }}
      role={to ? 'button' : undefined}
      tabIndex={to ? 0 : undefined}
      className={`bg-white rounded-lg p-6 shadow-sm border border-gray-100 transition-all ${
        to
          ? 'cursor-pointer hover:shadow-md hover:border-teal-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-teal-400 active:translate-y-0'
          : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
          {trend && (
            <div className="flex items-center gap-1">
              <i className={`${trend.isPositive ? 'ri-arrow-up-line' : 'ri-arrow-down-line'} text-sm ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}></i>
              <span className={`text-sm font-medium ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {trend.value}
              </span>
              <span className="text-sm text-gray-500 ml-1">vs mes anterior</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 flex items-center justify-center rounded-lg ${color}`}>
          <i className={`${icon} text-xl`}></i>
        </div>
      </div>
    </div>
  );
}