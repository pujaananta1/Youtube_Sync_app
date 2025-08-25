import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface JoinRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { code: string; username: string }) => void;
  isLoading: boolean;
}

export default function JoinRoomModal({ isOpen, onClose, onSubmit, isLoading }: JoinRoomModalProps) {
  const [code, setCode] = useState("");
  const [username, setUsername] = useState("");
  const [errors, setErrors] = useState<{ code?: string; username?: string }>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    const newErrors: typeof errors = {};
    if (!code.trim()) newErrors.code = "Room code is required";
    if (!username.trim()) newErrors.username = "Username is required";
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      onSubmit({ code: code.trim(), username: username.trim() });
    }
  }

  function handleClose() {
    setCode("");
    setUsername("");
    setErrors({});
    onClose();
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glassmorphism border-purple-500/20 max-w-md">
        <DialogHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-door-open text-white text-2xl"></i>
          </div>
          <DialogTitle className="text-2xl font-bold text-white">Join a Room</DialogTitle>
          <p className="text-gray-400">Enter the room code to join the watch party</p>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="room-code" className="text-sm font-medium text-gray-300">
              Room Code
            </Label>
            <Input
              id="room-code"
              type="text"
              placeholder="ABC-123"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                if (errors.code) setErrors({ ...errors, code: undefined });
              }}
              className="bg-surface-dark border-gray-600 text-white placeholder-gray-400 focus:border-purple-400 text-center font-mono text-lg"
              data-testid="input-room-code"
            />
            {errors.code && (
              <p className="text-red-400 text-sm mt-1" data-testid="text-code-error">
                {errors.code}
              </p>
            )}
          </div>
          
          <div>
            <Label htmlFor="username" className="text-sm font-medium text-gray-300">
              Your Name
            </Label>
            <Input
              id="username"
              type="text"
              placeholder="Enter your name"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (errors.username) setErrors({ ...errors, username: undefined });
              }}
              className="bg-surface-dark border-gray-600 text-white placeholder-gray-400 focus:border-purple-400"
              data-testid="input-username"
            />
            {errors.username && (
              <p className="text-red-400 text-sm mt-1" data-testid="text-username-error">
                {errors.username}
              </p>
            )}
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
              data-testid="button-cancel-join"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
              data-testid="button-join-room-submit"
            >
              {isLoading ? "Joining..." : "Join Room"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
