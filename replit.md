# Overview

This is a Gimkit Bot Spawner application that allows users to spawn multiple bots for Gimkit games. The application consists of a React frontend with a modern UI built using shadcn/ui components and an Express.js backend with WebSocket support for real-time updates. Users can configure bot sessions by providing a game ID, bot name prefix, and the number of bots to spawn, then monitor the connection progress in real-time.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development/build tooling
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom design tokens and dark theme support
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Real-time Communication**: WebSocket server using the 'ws' library for live bot connection updates
- **API Structure**: RESTful endpoints for session management with real-time WebSocket events
- **Bot Management**: Custom bot spawner service that handles concurrent bot connections to Gimkit games
- **Storage**: Pluggable storage interface with in-memory implementation (designed to support database backends)

## Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Three main entities - users, bot sessions, and bot connections
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment
- **Migrations**: Drizzle Kit for database schema management and migrations

## Key Design Patterns
- **Separation of Concerns**: Clear separation between client, server, and shared code directories
- **Event-Driven Architecture**: EventEmitter pattern for bot spawner with WebSocket broadcasting
- **Type Safety**: End-to-end TypeScript with shared schema validation using Zod
- **Component Architecture**: Modular React components with shadcn/ui design system
- **Real-time Updates**: WebSocket connection for live status updates during bot spawning

## Authentication & Authorization
- Session-based authentication with PostgreSQL session storage using connect-pg-simple
- User management with bcrypt password hashing (infrastructure in place, not fully implemented)

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon Database
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect
- **express**: Web framework for the backend API server
- **ws**: WebSocket library for real-time communication

## Frontend UI Dependencies
- **@radix-ui/***: Comprehensive set of accessible UI primitives (accordion, dialog, dropdown, etc.)
- **@tanstack/react-query**: Server state management and data fetching
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Zod resolver integration for form validation
- **wouter**: Lightweight routing library for React

## Development & Build Tools
- **vite**: Fast development server and build tool
- **tailwindcss**: Utility-first CSS framework
- **typescript**: Static type checking
- **drizzle-kit**: Database migration and management tool
- **esbuild**: JavaScript bundler for production builds

## Utility Libraries
- **zod**: Runtime type validation and schema definition
- **axios**: HTTP client for API requests
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional CSS class concatenation
- **class-variance-authority**: Type-safe CSS variant management

## Cloud Services
- **Neon Database**: Serverless PostgreSQL database hosting
- **Replit**: Development and deployment platform with integrated tooling