import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Room } from "@shared/schema";

interface VideoQueueProps {
  room: Room;
}

export default function VideoQueue({ room }: VideoQueueProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const queueMutation = useMutation({
    mutationFn: async ({ action, videoUrl, itemId }: { action: string; videoUrl?: string; itemId?: string }) => {
      const response = await apiRequest("POST", `/api/rooms/${room.id}/queue`, { action, videoUrl, itemId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms", room.id] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update queue",
        variant: "destructive",
      });
    },
  });

  function handleAddCurrentVideo() {
    if (!room.currentVideoUrl) {
      toast({
        title: "No video loaded",
        description: "Load a video first to add it to the queue",
        variant: "destructive",
      });
      return;
    }

    queueMutation.mutate({ action: "add", videoUrl: room.currentVideoUrl });
  }

  function handleRemoveFromQueue(itemId: string) {
    queueMutation.mutate({ action: "remove", itemId });
  }

  function handleClearQueue() {
    queueMutation.mutate({ action: "clear" });
  }

  const videoQueue = Array.isArray(room.videoQueue) ? room.videoQueue : [];

  return (
    <div className="glassmorphism rounded-2xl p-6 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center">
          <i className="fas fa-list-ol mr-2 text-purple-400"></i>Queue
        </h3>
        {videoQueue.length > 0 && (
          <Button
            onClick={handleClearQueue}
            variant="ghost"
            size="sm"
            className="text-purple-400 hover:text-purple-300"
            data-testid="button-clear-queue"
          >
            <i className="fas fa-trash text-sm"></i>
          </Button>
        )}
      </div>
      
      <div className="space-y-3">
        {videoQueue.length === 0 ? (
          <div className="text-center py-8">
            <i className="fas fa-list text-3xl text-gray-500 mb-3"></i>
            <p className="text-gray-400 text-sm">No videos in queue</p>
          </div>
        ) : (
          videoQueue.map((video, index) => (
            <div
              key={video.id}
              className="flex items-start space-x-3 p-3 bg-surface-dark rounded-lg hover:bg-surface-light transition-colors group"
              data-testid={`queue-item-${video.id}`}
            >
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-16 h-10 object-cover rounded flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" data-testid={`text-video-title-${video.id}`}>
                  {video.title}
                </p>
                <p className="text-xs text-gray-400 truncate" data-testid={`text-video-channel-${video.id}`}>
                  {video.channel}
                </p>
                <p className="text-xs text-gray-500" data-testid={`text-video-duration-${video.id}`}>
                  {video.duration}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-purple-400 font-semibold" data-testid={`text-queue-position-${video.id}`}>
                  {index + 1}
                </span>
                <Button
                  onClick={() => handleRemoveFromQueue(video.id)}
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300"
                  data-testid={`button-remove-${video.id}`}
                >
                  <i className="fas fa-times text-xs"></i>
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
      
      <Button
        onClick={handleAddCurrentVideo}
        disabled={!room.currentVideoUrl || queueMutation.isPending}
        className="w-full mt-4 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
        data-testid="button-add-to-queue"
      >
        <i className="fas fa-plus mr-2"></i>
        {queueMutation.isPending ? "Adding..." : "Add Current Video"}
      </Button>
    </div>
  );
}
