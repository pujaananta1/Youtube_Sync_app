# YouTube Sync - Watch Together App

## Overview

YouTube Sync is a real-time video synchronization platform that enables multiple users to watch YouTube videos together in synchronized rooms. The application provides seamless video playback coordination, room management, and real-time user interaction features. Built as a modern web application, it combines a React-based frontend with an Express.js backend to deliver a comprehensive "watch party" experience with glassmorphism design aesthetics and responsive functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18.3.1 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing with two main routes (home and room pages)
- **State Management**: TanStack Query for server state management and caching with 5-second refetch intervals for real-time updates
- **UI Components**: Shadcn UI component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom glassmorphism design system featuring navy-based dark theme and backdrop blur effects
- **Build System**: Vite for fast development and optimized production builds

### Backend Architecture
- **Framework**: Express.js with TypeScript for type-safe API development
- **Data Storage**: In-memory storage using Map-based data structures for fast operations without external database dependencies
- **API Design**: RESTful endpoints with comprehensive CRUD operations for rooms, users, activities, and video controls
- **Validation**: Zod schemas for request/response validation and type inference
- **Real-time Updates**: Polling-based synchronization every 5 seconds rather than WebSocket connections

### Data Models
- **Rooms**: Core entities with video state, user management, queue system, and settings configuration
- **Users**: Simple user objects linked to rooms with online status tracking
- **Activities**: Event logging system for room actions and user interactions
- **Video Queue**: JSON-based queue system for managing upcoming videos with metadata

### YouTube Integration
- **Video Player**: YouTube Iframe API integration for embedded video playback
- **URL Processing**: Custom YouTube URL parsing to extract video IDs from various YouTube URL formats
- **Video Controls**: Synchronized play/pause/seek operations across all room participants
- **Metadata Extraction**: Automatic video title and channel information retrieval

### Authentication & Security
- **No Authentication**: Currently operates without user authentication - uses simple username system
- **Room Access**: Public/private room designation with shareable room codes for access control
- **Host Privileges**: Basic host-based permissions for room management and video controls

## External Dependencies

### Core Dependencies
- **@tanstack/react-query**: Server state management and caching with background refetching
- **wouter**: Lightweight routing library for client-side navigation
- **zod**: TypeScript-first schema validation for API request/response validation
- **drizzle-orm & drizzle-zod**: Database ORM and schema validation (configured for PostgreSQL but currently using in-memory storage)

### UI & Styling
- **@radix-ui/react-***: Comprehensive accessible component primitives for dialogs, dropdowns, forms, and interactive elements
- **tailwindcss**: Utility-first CSS framework with custom design system configuration
- **class-variance-authority**: Utility for creating variant-based component styling
- **lucide-react**: Icon library for consistent iconography

### Development & Build
- **vite**: Fast build tool with React plugin for development and production builds
- **typescript**: Type safety across frontend and backend codebases
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for Replit environment

### YouTube Integration
- **YouTube Iframe API**: External script loaded dynamically for video player functionality (loaded via CDN)

### Database Configuration
- **@neondatabase/serverless**: PostgreSQL adapter configured for potential future database migration
- **connect-pg-simple**: PostgreSQL session store (configured but not actively used)

Note: While the application is configured with Drizzle ORM and PostgreSQL dependencies, it currently operates with in-memory storage for simplicity and fast development cycles. The database configuration exists to support future migration to persistent storage.