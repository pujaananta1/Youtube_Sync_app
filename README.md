# YouTube Sync - Watch Together App
👉 [Live Demo on Render](https://youtube-sync-app-1o9v.onrender.com)

A modern, real-time YouTube synchronization application that enables multiple users to watch videos together in synchronized rooms. Built with React, Express, and YouTube's Iframe API.

![YouTube Sync](https://img.shields.io/badge/Status-Production%20Ready-green)
![React](https://img.shields.io/badge/React-18.3.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-blue)
![Express](https://img.shields.io/badge/Express-4.21.2-green)

## 🚀 Features

### Core Functionality
- **Real-time Video Sync**: All users in a room watch videos in perfect synchronization
- **Room Management**: Create private/public rooms with shareable codes
- **YouTube Integration**: Seamless video loading via YouTube Iframe API
- **Video Queue**: Add and manage upcoming videos
- **User Presence**: See who's currently watching with you
- **Activity Feed**: Track room events in real-time

### Modern UI/UX
- **Glassmorphism Design**: Beautiful frosted glass effects with backdrop blur
- **Dark Theme**: Navy-based color scheme optimized for video watching
- **Responsive Layout**: Works perfectly on desktop and mobile devices
- **Smooth Animations**: Engaging fade-in and slide-up transitions
- **Toast Notifications**: User-friendly success and error messages

### Technical Features
- **TypeScript**: Full type safety across frontend and backend
- **Real-time Updates**: Automatic synchronization every 5 seconds
- **Error Handling**: Comprehensive validation and user feedback
- **Modern Stack**: React hooks, TanStack Query, Tailwind CSS
- **Production Ready**: Optimized build and deployment configuration

## 🛠️ Tech Stack

### Frontend
- **React** with modern hooks and functional components
- **TypeScript** for type safety and better development experience
- **Tailwind CSS** for utility-first styling
- **Shadcn UI** for beautiful, accessible components
- **TanStack Query** for server state management
- **Wouter** for lightweight client-side routing
- **YouTube Iframe API** for video player integration

### Backend
- **Express.js** for robust server architecture
- **TypeScript** for type-safe API development
- **In-Memory Storage** for fast data operations
- **Zod** for request validation
- **RESTful API** design patterns

### DevOps & Tools
- **Vite** for fast development and optimized builds
- **ESBuild** for lightning-fast TypeScript compilation
- **PostCSS** with Autoprefixer for CSS processing
- **Comprehensive README** for easy project onboarding

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/pujaananta1/Youtube_Sync_app.git
   cd youtube-sync
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   ```
   http://localhost:5000
   ```

The app will automatically start both frontend and backend services on port 5000.

## 🎯 Usage

### Creating a Room
1. Click "Create New Room" on the home page
2. Enter a room name and choose privacy settings
3. Share the generated room code with friends

### Joining a Room
1. Click "Join Existing Room" on the home page
2. Enter the room code provided by the host
3. Add your username and join the watch party

### Watching Videos
1. Paste any YouTube URL in the video input field
2. Click "Load Video" to start watching together
3. Use play/pause controls - all users stay synchronized
4. Add videos to the queue for continuous watching

### Room Management
- **Force Sync**: Manually synchronize all users if needed
- **Queue Management**: Add, remove, or clear queued videos
- **Room Settings**: Toggle auto-sync, queue permissions, and more
- **Activity Feed**: Monitor user joins, video changes, and controls

## 🚀 Deployment (Render)

You can deploy the app easily on [Render](https://render.com):
 
