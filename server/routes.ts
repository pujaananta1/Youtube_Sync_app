import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertRoomSchema, 
  insertUserSchema, 
  insertActivitySchema,
  youtubeUrlSchema,
  joinRoomSchema,
  videoControlSchema,
  queueActionSchema,
  type VideoQueueItem
} from "@shared/schema";
import { randomBytes } from "crypto";

function generateRoomCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 3; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  result += '-';
  for (let i = 0; i < 3; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function extractYouTubeVideoId(url: string): string | null {
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[7].length === 11) ? match[7] : null;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Create a new room
  app.post("/api/rooms", async (req, res) => {
    try {
      const { name, hostId, isPrivate } = insertRoomSchema.parse(req.body);
      const code = generateRoomCode();
      
      const room = await storage.createRoom({
        code,
        name,
        hostId,
        isPrivate: isPrivate || false,
        currentVideoUrl: null,
        currentVideoId: null,
        currentVideoTitle: null,
        currentVideoChannel: null,
        currentVideoTime: "0",
        isPlaying: false,
        videoQueue: [],
        settings: {
          autoSync: true,
          allowQueueAdd: true,
          showCursors: false
        }
      });

      // Create host user
      await storage.createUser({
        username: `Host`,
        roomId: room.id,
        isOnline: true,
      });

      // Create activity
      await storage.createActivity({
        roomId: room.id,
        userId: hostId,
        type: "room_created",
        message: "Room created",
      });

      res.json(room);
    } catch (error) {
      res.status(400).json({ message: "Invalid room data" });
    }
  });

  // Join a room
  app.post("/api/rooms/join", async (req, res) => {
    try {
      const { code, username } = joinRoomSchema.parse(req.body);
      
      const room = await storage.getRoomByCode(code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const user = await storage.createUser({
        username,
        roomId: room.id,
        isOnline: true,
      });

      // Create activity
      await storage.createActivity({
        roomId: room.id,
        userId: user.id,
        type: "user_joined",
        message: `${username} joined the room`,
      });

      res.json({ room, user });
    } catch (error) {
      res.status(400).json({ message: "Invalid join data" });
    }
  });

  // Get room details
  app.get("/api/rooms/:roomId", async (req, res) => {
    try {
      const room = await storage.getRoomById(req.params.roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const users = await storage.getUsersByRoom(room.id);
      const activities = await storage.getActivitiesByRoom(room.id, 10);

      res.json({ room, users, activities });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Update room video
  app.post("/api/rooms/:roomId/video", async (req, res) => {
    try {
      const { url } = youtubeUrlSchema.parse(req.body);
      const videoId = extractYouTubeVideoId(url);
      
      if (!videoId) {
        return res.status(400).json({ message: "Invalid YouTube URL" });
      }

      // In a real app, you'd fetch video details from YouTube API
      const title = "Video Title"; // Mock title
      const channel = "Channel Name"; // Mock channel

      const room = await storage.updateRoomVideo(
        req.params.roomId,
        url,
        videoId,
        title,
        channel
      );

      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      // Create activity
      await storage.createActivity({
        roomId: room.id,
        userId: "user", // Should be from session
        type: "video_loaded",
        message: `Video loaded: ${title}`,
      });

      res.json(room);
    } catch (error) {
      res.status(400).json({ message: "Invalid video URL" });
    }
  });

  // Control video playback
  app.post("/api/rooms/:roomId/control", async (req, res) => {
    try {
      const { action, time } = videoControlSchema.parse(req.body);
      
      const room = await storage.getRoomById(req.params.roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      let updatedRoom;
      if (action === "seek" && time) {
        updatedRoom = await storage.updateRoomPlayState(req.params.roomId, room.isPlaying || false, time);
      } else {
        const isPlaying = action === "play";
        updatedRoom = await storage.updateRoomPlayState(
          req.params.roomId, 
          isPlaying, 
          room.currentVideoTime || "0"
        );
      }

      // Create activity
      await storage.createActivity({
        roomId: req.params.roomId,
        userId: "user", // Should be from session
        type: `video_${action}`,
        message: `Video ${action}${action === "seek" ? ` to ${time}` : ""}`,
      });

      res.json(updatedRoom);
    } catch (error) {
      res.status(400).json({ message: "Invalid control action" });
    }
  });

  // Manage video queue
  app.post("/api/rooms/:roomId/queue", async (req, res) => {
    try {
      const { action, videoUrl, itemId } = queueActionSchema.parse(req.body);
      
      let updatedRoom;
      
      if (action === "add" && videoUrl) {
        const videoId = extractYouTubeVideoId(videoUrl);
        if (!videoId) {
          return res.status(400).json({ message: "Invalid YouTube URL" });
        }

        const queueItem: VideoQueueItem = {
          id: randomBytes(8).toString('hex'),
          url: videoUrl,
          videoId,
          title: "Video Title", // Mock - should fetch from YouTube API
          channel: "Channel Name", // Mock
          duration: "3:45", // Mock
          thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
          addedBy: "user", // Should be from session
        };

        updatedRoom = await storage.addToQueue(req.params.roomId, queueItem);
        
        await storage.createActivity({
          roomId: req.params.roomId,
          userId: "user",
          type: "video_added_to_queue",
          message: `Added video to queue: ${queueItem.title}`,
        });
      } else if (action === "remove" && itemId) {
        updatedRoom = await storage.removeFromQueue(req.params.roomId, itemId);
      } else if (action === "clear") {
        updatedRoom = await storage.clearQueue(req.params.roomId);
      }

      if (!updatedRoom) {
        return res.status(404).json({ message: "Room not found" });
      }

      res.json(updatedRoom);
    } catch (error) {
      res.status(400).json({ message: "Invalid queue action" });
    }
  });

  // Get room activities
  app.get("/api/rooms/:roomId/activities", async (req, res) => {
    try {
      const activities = await storage.getActivitiesByRoom(req.params.roomId, 20);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Update room settings
  app.patch("/api/rooms/:roomId/settings", async (req, res) => {
    try {
      const room = await storage.getRoomById(req.params.roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const updatedRoom = await storage.updateRoom(req.params.roomId, {
        settings: { ...room.settings, ...req.body },
      });

      res.json(updatedRoom);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Leave room
  app.post("/api/rooms/:roomId/leave", async (req, res) => {
    try {
      const { userId } = req.body;
      
      await storage.updateUser(userId, { isOnline: false });
      
      const user = await storage.getUser(userId);
      if (user) {
        await storage.createActivity({
          roomId: req.params.roomId,
          userId,
          type: "user_left",
          message: `${user.username} left the room`,
        });
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
