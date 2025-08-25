import { type Activity } from "@shared/schema";

interface ActivityFeedProps {
  activities: Activity[];
}

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  function getActivityIcon(type: string): string {
    switch (type) {
      case "user_joined":
        return "fas fa-user-plus";
      case "user_left":
        return "fas fa-user-minus";
      case "video_loaded":
      case "video_play":
        return "fas fa-play";
      case "video_pause":
        return "fas fa-pause";
      case "video_added_to_queue":
        return "fas fa-plus";
      case "video_seek":
        return "fas fa-fast-forward";
      case "room_created":
        return "fas fa-home";
      default:
        return "fas fa-bell";
    }
  }

  function getActivityColor(type: string): string {
    switch (type) {
      case "user_joined":
        return "bg-green-500";
      case "user_left":
        return "bg-red-500";
      case "video_loaded":
      case "video_play":
      case "video_pause":
        return "bg-blue-500";
      case "video_added_to_queue":
        return "bg-purple-500";
      case "video_seek":
        return "bg-orange-500";
      case "room_created":
        return "bg-indigo-500";
      default:
        return "bg-gray-500";
    }
  }

  function formatTimeAgo(date: Date | null | undefined): string {
    if (!date) return "Unknown time";
    
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  }

  return (
    <div className="glassmorphism rounded-2xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <i className="fas fa-bell mr-2 text-purple-400"></i>Activity
      </h3>
      
      <div className="space-y-3 max-h-48 overflow-y-auto">
        {activities.length === 0 ? (
          <div className="text-center py-4">
            <i className="fas fa-clock text-2xl text-gray-500 mb-2"></i>
            <p className="text-gray-400 text-sm">No recent activity</p>
          </div>
        ) : (
          activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start space-x-3 text-sm"
              data-testid={`activity-${activity.id}`}
            >
              <div className={`w-6 h-6 ${getActivityColor(activity.type)} rounded-full flex items-center justify-center flex-shrink-0 mt-0.5`}>
                <i className={`${getActivityIcon(activity.type)} text-xs text-white`}></i>
              </div>
              <div className="flex-1">
                <p className="text-gray-300" data-testid={`text-activity-message-${activity.id}`}>
                  {activity.message}
                </p>
                <p className="text-xs text-gray-500" data-testid={`text-activity-time-${activity.id}`}>
                  {formatTimeAgo(activity.createdAt)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
