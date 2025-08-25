import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Room } from "@shared/schema";

interface RoomControlsProps {
  room: Room;
}

export default function RoomControls({ room }: RoomControlsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState(room.settings || {
    autoSync: true,
    allowQueueAdd: true,
    showCursors: false,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: typeof settings) => {
      const response = await apiRequest("PATCH", `/api/rooms/${room.id}/settings`, newSettings);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms", room.id] });
      toast({
        title: "Settings updated",
        description: "Room settings have been saved",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const controlMutation = useMutation({
    mutationFn: async (action: string) => {
      if (action === "sync") {
        // Force sync all users
        const response = await apiRequest("POST", `/api/rooms/${room.id}/control`, { action: "seek", time: room.currentVideoTime });
        return response.json();
      }
      return Promise.resolve();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms", room.id] });
      toast({
        title: "Success",
        description: "All users synchronized",
      });
    },
  });

  function handleSettingChange(key: keyof typeof settings, value: boolean) {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    updateSettingsMutation.mutate(newSettings);
  }

  function handleSyncAll() {
    controlMutation.mutate("sync");
  }

  function handleCreateNewRoom() {
    window.location.href = "/";
  }

  return (
    <div className="glassmorphism rounded-2xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <i className="fas fa-cog mr-2 text-purple-400"></i>Room Controls
      </h3>
      
      <div className="space-y-3 mb-6">
        <Button
          onClick={handleSyncAll}
          disabled={controlMutation.isPending}
          className="w-full bg-blue-600 hover:bg-blue-700"
          data-testid="button-sync-all"
        >
          <i className="fas fa-sync mr-2"></i>
          {controlMutation.isPending ? "Syncing..." : "Force Sync All"}
        </Button>
        
        <Button
          onClick={handleCreateNewRoom}
          className="w-full bg-green-600 hover:bg-green-700"
          data-testid="button-create-new-room"
        >
          <i className="fas fa-plus mr-2"></i>Create New Room
        </Button>
      </div>
      
      {/* Room Settings */}
      <div className="pt-4 border-t border-gray-600">
        <h4 className="text-sm font-semibold text-gray-300 mb-3">Settings</h4>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="auto-sync" className="text-sm text-gray-300">
              Auto-sync on join
            </Label>
            <Switch
              id="auto-sync"
              checked={settings.autoSync}
              onCheckedChange={(checked) => handleSettingChange("autoSync", checked)}
              data-testid="switch-auto-sync"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="allow-queue" className="text-sm text-gray-300">
              Allow queue additions
            </Label>
            <Switch
              id="allow-queue"
              checked={settings.allowQueueAdd}
              onCheckedChange={(checked) => handleSettingChange("allowQueueAdd", checked)}
              data-testid="switch-allow-queue"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="show-cursors" className="text-sm text-gray-300">
              Show user cursors
            </Label>
            <Switch
              id="show-cursors"
              checked={settings.showCursors}
              onCheckedChange={(checked) => handleSettingChange("showCursors", checked)}
              data-testid="switch-show-cursors"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
