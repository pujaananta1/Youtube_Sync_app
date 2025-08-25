import { type Room, type InsertRoom, type User, type InsertUser, type Activity, type InsertActivity, type VideoQueueItem } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Room management
  createRoom(room: InsertRoom): Promise<Room>;
  getRoomByCode(code: string): Promise<Room | undefined>;
  getRoomById(id: string): Promise<Room | undefined>;
  updateRoom(id: string, updates: Partial<Room>): Promise<Room | undefined>;
  deleteRoom(id: string): Promise<boolean>;
  
  // User management
  createUser(user: InsertUser): Promise<User>;
  getUser(id: string): Promise<User | undefined>;
  getUsersByRoom(roomId: string): Promise<User[]>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  
  // Activity management
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivitiesByRoom(roomId: string, limit?: number): Promise<Activity[]>;
  
  // Room state management
  updateRoomVideo(roomId: string, videoUrl: string, videoId: string, title: string, channel: string): Promise<Room | undefined>;
  updateRoomPlayState(roomId: string, isPlaying: boolean, currentTime: string): Promise<Room | undefined>;
  addToQueue(roomId: string, video: VideoQueueItem): Promise<Room | undefined>;
  removeFromQueue(roomId: string, itemId: string): Promise<Room | undefined>;
  clearQueue(roomId: string): Promise<Room | undefined>;
}

export class MemStorage implements IStorage {
  private rooms: Map<string, Room>;
  private users: Map<string, User>;
  private activities: Map<string, Activity>;

  constructor() {
    this.rooms = new Map();
    this.users = new Map();
    this.activities = new Map();
  }

  // Room management
  async createRoom(insertRoom: InsertRoom): Promise<Room> {
    const id = randomUUID();
    const room: Room = {
      ...insertRoom,
      id,
      settings: insertRoom.settings || null,
      isPrivate: insertRoom.isPrivate || null,
      currentVideoUrl: insertRoom.currentVideoUrl || null,
      currentVideoId: insertRoom.currentVideoId || null,
      currentVideoTitle: insertRoom.currentVideoTitle || null,
      currentVideoChannel: insertRoom.currentVideoChannel || null,
      currentVideoTime: insertRoom.currentVideoTime || null,
      isPlaying: insertRoom.isPlaying || null,
      videoQueue: Array.isArray(insertRoom.videoQueue) ? insertRoom.videoQueue : null,
      createdAt: new Date(),
    };
    this.rooms.set(id, room);
    return room;
  }

  async getRoomByCode(code: string): Promise<Room | undefined> {
    return Array.from(this.rooms.values()).find(room => room.code === code);
  }

  async getRoomById(id: string): Promise<Room | undefined> {
    return this.rooms.get(id);
  }

  async updateRoom(id: string, updates: Partial<Room>): Promise<Room | undefined> {
    const room = this.rooms.get(id);
    if (!room) return undefined;
    
    const updatedRoom = { ...room, ...updates };
    this.rooms.set(id, updatedRoom);
    return updatedRoom;
  }

  async deleteRoom(id: string): Promise<boolean> {
    return this.rooms.delete(id);
  }

  // User management
  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      roomId: insertUser.roomId || null,
      isOnline: insertUser.isOnline || null,
      joinedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUsersByRoom(roomId: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.roomId === roomId && user.isOnline);
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  // Activity management
  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      ...insertActivity,
      id,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  async getActivitiesByRoom(roomId: string, limit: number = 10): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(activity => activity.roomId === roomId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
  }

  // Room state management
  async updateRoomVideo(roomId: string, videoUrl: string, videoId: string, title: string, channel: string): Promise<Room | undefined> {
    return this.updateRoom(roomId, {
      currentVideoUrl: videoUrl,
      currentVideoId: videoId,
      currentVideoTitle: title,
      currentVideoChannel: channel,
      currentVideoTime: "0",
      isPlaying: false,
    });
  }

  async updateRoomPlayState(roomId: string, isPlaying: boolean, currentTime: string): Promise<Room | undefined> {
    return this.updateRoom(roomId, {
      isPlaying,
      currentVideoTime: currentTime,
    });
  }

  async addToQueue(roomId: string, video: VideoQueueItem): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;

    const currentQueue = Array.isArray(room.videoQueue) ? room.videoQueue : [];
    const updatedQueue = [...currentQueue, video];
    
    return this.updateRoom(roomId, { videoQueue: updatedQueue });
  }

  async removeFromQueue(roomId: string, itemId: string): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;

    const currentQueue = Array.isArray(room.videoQueue) ? room.videoQueue : [];
    const updatedQueue = currentQueue.filter(item => item.id !== itemId);
    
    return this.updateRoom(roomId, { videoQueue: updatedQueue });
  }

  async clearQueue(roomId: string): Promise<Room | undefined> {
    return this.updateRoom(roomId, { videoQueue: [] });
  }
}

export const storage = new MemStorage();
