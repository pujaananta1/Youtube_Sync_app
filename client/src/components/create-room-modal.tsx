import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; isPrivate: boolean }) => void;
  isLoading: boolean;
}

export default function CreateRoomModal({ isOpen, onClose, onSubmit, isLoading }: CreateRoomModalProps) {
  const [name, setName] = useState("");
  const [privacy, setPrivacy] = useState("private");
  const [errors, setErrors] = useState<{ name?: string }>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    const newErrors: typeof errors = {};
    if (!name.trim()) newErrors.name = "Room name is required";
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      onSubmit({ 
        name: name.trim(), 
        isPrivate: privacy === "private" 
      });
    }
  }

  function handleClose() {
    setName("");
    setPrivacy("private");
    setErrors({});
    onClose();
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glassmorphism border-purple-500/20 max-w-md">
        <DialogHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-plus text-white text-2xl"></i>
          </div>
          <DialogTitle className="text-2xl font-bold text-white">Create New Room</DialogTitle>
          <p className="text-gray-400">Set up a new watch party room</p>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="room-name" className="text-sm font-medium text-gray-300">
              Room Name
            </Label>
            <Input
              id="room-name"
              type="text"
              placeholder="Movie Night with Friends"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors({ ...errors, name: undefined });
              }}
              className="bg-surface-dark border-gray-600 text-white placeholder-gray-400 focus:border-purple-400"
              data-testid="input-room-name"
            />
            {errors.name && (
              <p className="text-red-400 text-sm mt-1" data-testid="text-name-error">
                {errors.name}
              </p>
            )}
          </div>
          
          <div>
            <Label htmlFor="room-privacy" className="text-sm font-medium text-gray-300">
              Privacy
            </Label>
            <Select value={privacy} onValueChange={setPrivacy}>
              <SelectTrigger 
                id="room-privacy"
                className="bg-surface-dark border-gray-600 text-white focus:border-purple-400"
                data-testid="select-room-privacy"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surface-dark border-gray-600">
                <SelectItem value="public" className="text-white hover:bg-gray-700">
                  Public - Anyone can join
                </SelectItem>
                <SelectItem value="private" className="text-white hover:bg-gray-700">
                  Private - Invite only
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
              data-testid="button-cancel-create"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
              data-testid="button-create-room-submit"
            >
              {isLoading ? "Creating..." : "Create Room"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
