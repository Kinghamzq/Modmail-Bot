# ModMail Discord Bot Dashboard

## Overview

A Discord ModMail bot system with a web-based admin dashboard. Users can DM the bot to create support tickets, which are synced to a PostgreSQL database and viewable through a React dashboard. The system enables staff to manage and review support conversations through both Discord threads and the web interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled with Vite
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with a Discord-inspired dark theme, using CSS variables for theming
- **UI Components**: shadcn/ui component library (New York style) built on Radix UI primitives
- **Animations**: Framer Motion for smooth transitions

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript compiled with tsx for development, esbuild for production
- **API Design**: RESTful endpoints defined in shared route contracts (`shared/routes.ts`) with Zod validation
- **Bot Integration**: Discord.js client running alongside the Express server

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema-to-validation integration
- **Schema Location**: `shared/schema.ts` contains table definitions shared between client and server
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization

### Project Structure
```
client/          # React frontend application
├── src/
│   ├── components/   # UI components including shadcn/ui
│   ├── hooks/        # Custom React hooks for data fetching
│   ├── pages/        # Route page components
│   └── lib/          # Utilities and query client
server/          # Express backend
├── bot.ts       # Discord bot logic
├── db.ts        # Database connection
├── routes.ts    # API endpoint handlers
└── storage.ts   # Data access layer
shared/          # Code shared between client and server
├── schema.ts    # Drizzle table definitions and Zod schemas
└── routes.ts    # API contract definitions
```

### Key Design Patterns
- **Shared Types**: Database schema types and API contracts are defined once in `shared/` and used by both frontend and backend
- **Storage Pattern**: `IStorage` interface abstracts database operations, implemented by `DatabaseStorage` class
- **API Contract**: Routes defined with method, path, input validation, and response schemas for type-safe API calls

## External Dependencies

### Discord Integration
- **Discord.js**: Bot framework for handling DMs, creating threads, and managing modmail conversations
- **Required Secrets**: 
  - `DISCORD_BOT_TOKEN` - Bot authentication token
  - `DISCORD_GUILD_ID` - Server ID for ticket channels
  - `DISCORD_CATEGORY_ID` - Category ID for organizing ticket threads

### Database
- **PostgreSQL**: Primary data store for tickets and messages
- **Required Secrets**: `DATABASE_URL` - PostgreSQL connection string
- **Connection**: Uses `pg` Pool for connection management

### Development Tools
- **Replit Plugins**: 
  - `@replit/vite-plugin-runtime-error-modal` for error overlay
  - `@replit/vite-plugin-cartographer` and `@replit/vite-plugin-dev-banner` for Replit integration (dev only)