interface Activity {
  id: number;
  type: string;
  description: string;
  time: string;
  icon: string;
  color: string;
}

interface RecentActivityProps {
  activities: Activity[];
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Actividad Reciente</h3>
          <p className="text-sm text-gray-500 mt-1">Últimas acciones en la clínica</p>
        </div>
        <button className="text-sm font-medium text-sky-600 hover:text-sky-700 whitespace-nowrap">
          Ver todo
        </button>
      </div>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div 
            key={activity.id}
            className="flex items-start gap-3"
          >
            <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${activity.color} flex-shrink-0`}>
              <i className={`${activity.icon} text-lg`}></i>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900">{activity.description}</p>
              <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
