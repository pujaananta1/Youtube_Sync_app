import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Room } from "@shared/schema";
import { loadYouTubeAPI, createPlayer, destroyPlayer } from "@/lib/youtube";

interface VideoPlayerProps {
  room: Room;
}

export default function VideoPlayer({ room }: VideoPlayerProps) {
  const [videoUrl, setVideoUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState(80);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState("0:00");
  const [duration, setDuration] = useState("0:00");
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const loadVideoMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await apiRequest("POST", `/api/rooms/${room.id}/video`, { url });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms", room.id] });
      toast({
        title: "Success",
        description: "Video loaded successfully",
      });
      setVideoUrl("");
      setUrlError("");
    },
    onError: () => {
      setUrlError("Please enter a valid YouTube URL");
    },
  });

  const controlVideoMutation = useMutation({
    mutationFn: async ({ action, time }: { action: string; time?: string }) => {
      const response = await apiRequest("POST", `/api/rooms/${room.id}/control`, { action, time });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms", room.id] });
    },
  });

  // Initialize YouTube player
  useEffect(() => {
    if (room.currentVideoId && containerRef.current) {
      loadYouTubeAPI().then(() => {
        if (playerRef.current) {
          destroyPlayer(playerRef.current);
        }
        
        playerRef.current = createPlayer(containerRef.current!, room.currentVideoId!, {
          onReady: () => {
            setIsLoading(false);
            if (room.isPlaying) {
              playerRef.current?.playVideo();
            }
            playerRef.current?.setVolume(volume);
          },
          onStateChange: (event: any) => {
            const state = event.data;
            if (state === 1) { // Playing
              setIsPlaying(true);
            } else if (state === 2) { // Paused
              setIsPlaying(false);
            }
          },
        });
      });
    }

    return () => {
      if (playerRef.current) {
        destroyPlayer(playerRef.current);
      }
    };
  }, [room.currentVideoId]);

  // Update player state when room state changes
  useEffect(() => {
    if (playerRef.current) {
      if (room.isPlaying && !isPlaying) {
        playerRef.current.playVideo();
      } else if (!room.isPlaying && isPlaying) {
        playerRef.current.pauseVideo();
      }
      
      // Sync time
      const currentPlayerTime = playerRef.current.getCurrentTime();
      const roomTime = parseFloat(room.currentVideoTime || "0");
      if (Math.abs(currentPlayerTime - roomTime) > 2) { // 2 second tolerance
        playerRef.current.seekTo(roomTime);
      }
    }
  }, [room.isPlaying, room.currentVideoTime]);

  // Update progress and time display
  useEffect(() => {
    const interval = setInterval(() => {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
        const current = playerRef.current.getCurrentTime();
        const total = playerRef.current.getDuration();
        
        if (total > 0) {
          setProgress((current / total) * 100);
          setCurrentTime(formatTime(current));
          setDuration(formatTime(total));
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  function handleLoadVideo() {
    if (!videoUrl.trim()) {
      setUrlError("Please enter a YouTube URL");
      return;
    }

    const youtubeRegex = /^https?:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]+/;
    if (!youtubeRegex.test(videoUrl)) {
      setUrlError("Please enter a valid YouTube URL");
      return;
    }

    setIsLoading(true);
    loadVideoMutation.mutate(videoUrl);
  }

  function handleTogglePlay() {
    const action = isPlaying ? "pause" : "play";
    controlVideoMutation.mutate({ action });
  }

  function handleSeek(value: number[]) {
    if (playerRef.current) {
      const total = playerRef.current.getDuration();
      const seekTime = (value[0] / 100) * total;
      controlVideoMutation.mutate({ action: "seek", time: seekTime.toString() });
    }
  }

  function handleVolumeChange(value: number[]) {
    const newVolume = value[0];
    setVolume(newVolume);
    if (playerRef.current) {
      playerRef.current.setVolume(newVolume);
    }
  }

  return (
    <div className="glassmorphism rounded-2xl p-6 animate-slide-up">
      {/* Video URL Input */}
      <div className="mb-6">
        <div className="flex space-x-3">
          <div className="flex-1 relative">
            <i className="fas fa-link absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <Input
              type="url"
              placeholder="Paste YouTube URL here..."
              value={videoUrl}
              onChange={(e) => {
                setVideoUrl(e.target.value);
                setUrlError("");
              }}
              className="bg-surface-dark border-gray-600 pl-12 text-white placeholder-gray-400 focus:border-purple-400"
              data-testid="input-video-url"
            />
          </div>
          <Button
            onClick={handleLoadVideo}
            disabled={loadVideoMutation.isPending}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
            data-testid="button-load-video"
          >
            <i className="fas fa-play mr-2"></i>
            {loadVideoMutation.isPending ? "Loading..." : "Load Video"}
          </Button>
        </div>
        {urlError && (
          <p className="text-red-400 text-sm mt-2" data-testid="text-url-error">
            {urlError}
          </p>
        )}
      </div>

      {/* Video Player Container */}
      <div className="relative bg-black rounded-xl overflow-hidden mb-6" style={{ aspectRatio: "16/9" }}>
        {room.currentVideoId ? (
          <div ref={containerRef} className="w-full h-full" data-testid="youtube-player" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
            <div className="text-center">
              <i className="fas fa-play-circle text-6xl text-gray-400 mb-4"></i>
              <p className="text-gray-300 text-lg">No video loaded</p>
              <p className="text-gray-500 text-sm">Enter a YouTube URL above to get started</p>
            </div>
          </div>
        )}
        
        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* Video info overlay */}
        {room.currentVideoTitle && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-black bg-opacity-70 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-1" data-testid="text-video-title">
                {room.currentVideoTitle}
              </h3>
              <p className="text-sm text-gray-300" data-testid="text-video-channel">
                {room.currentVideoChannel}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Video Controls */}
      <div className="glassmorphism rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <Button
              onClick={handleTogglePlay}
              disabled={!room.currentVideoId || controlVideoMutation.isPending}
              className="w-10 h-10 bg-purple-500 hover:bg-purple-600 rounded-full p-0"
              data-testid="button-play-pause"
            >
              <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} text-white`}></i>
            </Button>
            
            <div className="flex items-center space-x-2">
              <i className="fas fa-volume-up text-gray-400"></i>
              <Slider
                value={[volume]}
                onValueChange={handleVolumeChange}
                max={100}
                step={1}
                className="w-20"
                data-testid="slider-volume"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-3 text-sm text-gray-400">
            <span data-testid="text-current-time">{currentTime}</span>
            <span>/</span>
            <span data-testid="text-duration">{duration}</span>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="relative">
          <Slider
            value={[progress]}
            onValueChange={handleSeek}
            max={100}
            step={0.1}
            className="w-full"
            disabled={!room.currentVideoId}
            data-testid="slider-progress"
          />
        </div>
      </div>
    </div>
  );
}
