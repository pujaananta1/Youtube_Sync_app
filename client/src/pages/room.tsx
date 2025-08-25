import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import RoomHeader from "@/components/room-header";
import VideoPlayer from "@/components/video-player";
import VideoQueue from "@/components/video-queue";
import RoomControls from "@/components/room-controls";
import ActivityFeed from "@/components/activity-feed";
import { Skeleton } from "@/components/ui/skeleton";

export default function Room() {
  const { roomId } = useParams();

  const {
    data: roomData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["/api/rooms", roomId],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 5000, // Refetch every 5 seconds for real-time updates
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-navy-dark text-white">
        <header className="glassmorphism fixed top-0 left-0 right-0 z-50 px-6 py-4">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                <i className="fab fa-youtube text-white text-xl"></i>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                YouTube Sync
              </h1>
            </div>
          </div>
        </header>

        <main className="pt-20 min-h-screen">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <Skeleton className="h-20 w-full mb-8 rounded-2xl" />
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3">
                <Skeleton className="h-96 w-full rounded-2xl" />
              </div>
              <div className="lg:col-span-1 space-y-6">
                <Skeleton className="h-64 w-full rounded-2xl" />
                <Skeleton className="h-48 w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !roomData) {
    return (
      <div className="min-h-screen bg-navy-dark text-white flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-exclamation-triangle text-6xl text-red-400 mb-4"></i>
          <h1 className="text-2xl font-bold mb-2">Room Not Found</h1>
          <p className="text-gray-400">The room you're looking for doesn't exist or has been deleted.</p>
        </div>
      </div>
    );
  }

  const { room, users = [], activities = [] } = roomData || {};

  if (!room) {
    return (
      <div className="min-h-screen bg-navy-dark text-white flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-exclamation-triangle text-6xl text-red-400 mb-4"></i>
          <h1 className="text-2xl font-bold mb-2">Room Not Found</h1>
          <p className="text-gray-400">The room you're looking for doesn't exist or has been deleted.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-dark text-white">
      {/* Header */}
      <header className="glassmorphism fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
              <i className="fab fa-youtube text-white text-xl"></i>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              YouTube Sync
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 glassmorphism px-4 py-2 rounded-full">
              <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold" data-testid="text-user-initials">JD</span>
              </div>
              <span className="text-sm text-gray-300" data-testid="text-username">John Doe</span>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse-slow"></div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 min-h-screen">
        <div className="max-w-7xl mx-auto px-6 py-8">
          
          {/* Room Status */}
          <RoomHeader room={room} users={users} />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Video Player Section */}
            <div className="lg:col-span-3">
              <VideoPlayer room={room} />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              <VideoQueue room={room} />
              <RoomControls room={room} />
              <ActivityFeed activities={activities || []} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
