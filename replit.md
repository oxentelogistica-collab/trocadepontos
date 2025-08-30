# Points Exchange System

## Overview

This is a full-stack web application that manages a points-based reward system for delivery workers. The system allows administrators to manage deliverers, products, and point transactions, while providing a public catalog for deliverers to redeem their points for products. The application features two main user flows: an admin dashboard for system management and a public storefront for point redemption.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built with React and TypeScript, utilizing a component-based architecture with shadcn/ui for the design system. The application uses Wouter for lightweight client-side routing and TanStack Query for efficient data fetching and state management. The UI follows a modern design pattern with Tailwind CSS for styling and includes responsive design considerations.

### Backend Architecture
The server is built with Express.js and follows a RESTful API design pattern. The application uses a modular approach with separate route handlers and a dedicated storage layer that abstracts database operations. Authentication is handled through simple credential verification for admins and CPF-based lookup for deliverers.

### Database Design
The system uses PostgreSQL with Drizzle ORM for type-safe database operations. The schema includes four main entities:
- **Users**: Admin authentication
- **Deliverers**: Worker profiles with point balances (common and gold points)
- **Products**: Catalog items with dual pricing (common/gold points)
- **Transactions**: Point redemption history
- **Upload History**: File processing audit trail

The database supports both common points and gold points as separate currencies, allowing for tiered reward structures.

### Authentication & Authorization
The system implements role-based access with two distinct user types:
- **Admins**: Username/password authentication with full system access
- **Deliverers**: CPF-based authentication for point redemption access

No session management is implemented, suggesting stateless authentication for the current scope.

### File Processing System
The application includes Excel file upload capabilities for bulk operations:
- Deliverer data import for onboarding
- Point balance updates for reward distribution
- Processing validation with error tracking and reporting

## External Dependencies

### Database & ORM
- **PostgreSQL**: Primary database using Neon serverless hosting
- **Drizzle ORM**: Type-safe database operations with schema validation
- **connect-pg-simple**: Session storage (though sessions aren't actively used)

### UI Framework & Styling
- **React**: Component-based frontend framework
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling framework
- **shadcn/ui**: Pre-built component library

### Data Management
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form handling with validation
- **Zod**: Runtime type validation and schema parsing

### File Processing
- **Multer**: File upload middleware
- **XLSX**: Excel file parsing for bulk operations

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety and development experience
- **ESBuild**: Production bundling for server code

### Authentication & Security
- **bcrypt**: Password hashing (configured but not actively used)
- **Wouter**: Lightweight client-side routing

The architecture supports horizontal scaling through its stateless design and external database hosting, while maintaining type safety throughout the stack with TypeScript and Drizzle ORM.