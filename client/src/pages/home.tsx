import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import CreateRoomModal from "@/components/create-room-modal";
import JoinRoomModal from "@/components/join-room-modal";

export default function Home() {
  const [, setLocation] = useLocation();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const { toast } = useToast();

  const joinRoomMutation = useMutation({
    mutationFn: async ({ code, username }: { code: string; username: string }) => {
      const response = await apiRequest("POST", "/api/rooms/join", { code, username });
      return response.json();
    },
    onSuccess: (data) => {
      setLocation(`/room/${data.room.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to join room. Please check the room code.",
        variant: "destructive",
      });
    },
  });

  const createRoomMutation = useMutation({
    mutationFn: async ({ name, isPrivate }: { name: string; isPrivate: boolean }) => {
      const response = await apiRequest("POST", "/api/rooms", {
        name,
        hostId: "host-user", // In real app, this would be from auth
        isPrivate,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setLocation(`/room/${data.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create room. Please try again.",
        variant: "destructive",
      });
    },
  });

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
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 min-h-screen flex items-center justify-center px-6">
        <div className="max-w-4xl mx-auto text-center">
          {/* Hero Section */}
          <div className="mb-12">
            <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Watch Together
            </h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Synchronize YouTube videos with friends in real-time. Create rooms, share links, and enjoy content together no matter where you are.
            </p>
          </div>

          {/* Action Cards */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <Card className="glassmorphism border-purple-500/20 hover:border-purple-500/40 transition-all transform hover:scale-105">
              <CardHeader>
                <CardTitle className="text-2xl text-white flex items-center justify-center">
                  <i className="fas fa-plus mr-3 text-green-400"></i>
                  Create Room
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 mb-6">
                  Start a new watch party and invite friends to join your room.
                </p>
                <Button
                  onClick={() => setShowCreateModal(true)}
                  className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 py-3 text-lg font-medium"
                  data-testid="button-create-room"
                >
                  Create New Room
                </Button>
              </CardContent>
            </Card>

            <Card className="glassmorphism border-purple-500/20 hover:border-purple-500/40 transition-all transform hover:scale-105">
              <CardHeader>
                <CardTitle className="text-2xl text-white flex items-center justify-center">
                  <i className="fas fa-door-open mr-3 text-blue-400"></i>
                  Join Room
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 mb-6">
                  Enter a room code to join an existing watch party.
                </p>
                <Button
                  onClick={() => setShowJoinModal(true)}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 py-3 text-lg font-medium"
                  data-testid="button-join-room"
                >
                  Join Existing Room
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="glassmorphism p-6 rounded-xl">
              <i className="fas fa-sync text-3xl text-purple-400 mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">Real-time Sync</h3>
              <p className="text-gray-400 text-sm">
                Video playback synchronized across all connected devices
              </p>
            </div>
            <div className="glassmorphism p-6 rounded-xl">
              <i className="fas fa-list text-3xl text-indigo-400 mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">Video Queue</h3>
              <p className="text-gray-400 text-sm">
                Create playlists and queue videos for seamless watching
              </p>
            </div>
            <div className="glassmorphism p-6 rounded-xl">
              <i className="fas fa-users text-3xl text-green-400 mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">Multi-user</h3>
              <p className="text-gray-400 text-sm">
                Support for multiple viewers with presence indicators
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <CreateRoomModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={(data) => {
          createRoomMutation.mutate(data);
          setShowCreateModal(false);
        }}
        isLoading={createRoomMutation.isPending}
      />

      <JoinRoomModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onSubmit={(data) => {
          joinRoomMutation.mutate(data);
          setShowJoinModal(false);
        }}
        isLoading={joinRoomMutation.isPending}
      />
    </div>
  );
}
