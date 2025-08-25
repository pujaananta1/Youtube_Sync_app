import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { type Room, type User } from "@shared/schema";

interface RoomHeaderProps {
  room: Room;
  users: User[];
}

export default function RoomHeader({ room, users }: RoomHeaderProps) {
  const { toast } = useToast();

  function handleCopyRoomLink() {
    const roomUrl = `${window.location.origin}/room/${room.id}`;
    navigator.clipboard.writeText(roomUrl).then(() => {
      toast({
        title: "Success",
        description: "Room link copied to clipboard",
      });
    });
  }

  function handleLeaveRoom() {
    window.location.href = "/";
  }

  function getUserInitials(username: string): string {
    return username
      .split(" ")
      .map(name => name[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }

  const gradientColors = [
    "from-blue-400 to-purple-400",
    "from-green-400 to-blue-400", 
    "from-pink-400 to-red-400",
    "from-yellow-400 to-orange-400",
    "from-indigo-400 to-purple-400",
  ];

  return (
    <div className="glassmorphism rounded-2xl p-6 mb-8 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <i className="fas fa-users text-purple-400"></i>
            <span className="font-semibold">Room:</span>
            <code 
              className="bg-surface-dark px-3 py-1 rounded-lg font-mono text-purple-300"
              data-testid="text-room-code"
            >
              {room.code}
            </code>
          </div>
          <div className="h-6 w-px bg-gray-600"></div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-300">
              <span data-testid="text-user-count">{users.length}</span> viewers
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            onClick={handleCopyRoomLink}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
            data-testid="button-share-room"
          >
            <i className="fas fa-share-alt mr-2"></i>Share Room
          </Button>
          <Button
            onClick={handleLeaveRoom}
            variant="destructive"
            data-testid="button-leave-room"
          >
            <i className="fas fa-sign-out-alt mr-2"></i>Leave
          </Button>
        </div>
      </div>
      
      {/* Connected Users */}
      <div className="flex items-center space-x-3">
        <span className="text-sm text-gray-400">Connected users:</span>
        <div className="flex items-center space-x-2 flex-wrap">
          {users.map((user, index) => (
            <div 
              key={user.id}
              className="flex items-center space-x-2 bg-surface-dark px-3 py-1 rounded-full"
              data-testid={`user-${user.id}`}
            >
              <div className={`w-6 h-6 bg-gradient-to-r ${gradientColors[index % gradientColors.length]} rounded-full flex items-center justify-center`}>
                <span className="text-xs font-semibold text-white">
                  {getUserInitials(user.username)}
                </span>
              </div>
              <span className="text-xs text-gray-300">{user.username}</span>
              {index === 0 && (
                <i className="fas fa-crown text-yellow-400 text-xs" title="Room Host"></i>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
