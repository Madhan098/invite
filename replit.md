# EventCraftPro

## Overview

EventCraftPro is a Flask-based web application that allows users to create and share beautiful digital event invitations. The platform supports multiple event types including weddings, birthdays, and anniversaries, offering customizable templates and RSVP functionality. Users can register, verify their accounts via OTP, create personalized invitations, and share them with guests who can respond with their attendance status.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Architecture
- **Framework**: Flask with SQLAlchemy ORM for database operations
- **Database**: SQLite for development with PostgreSQL support via environment variables
- **Authentication**: Session-based authentication with password hashing using Werkzeug
- **Email System**: OTP-based verification system (currently console-only for development)

### Frontend Architecture
- **Template Engine**: Jinja2 templates with Bootstrap 5 for responsive UI
- **JavaScript**: Vanilla JavaScript with modular approach (auth.js, event-form.js, main.js)
- **Styling**: Custom CSS with CSS variables for theming, Bootstrap integration

### Data Models
- **Users**: Core user management with email/mobile verification
- **OTP**: Time-based one-time passwords for account verification
- **EventType**: Configurable event categories with custom styling
- **Template**: Reusable invitation designs with different styles
- **Invitation**: User-created events with custom data and sharing capabilities
- **RSVP**: Guest responses with contact information and attendance status

### Security Features
- Password hashing with Werkzeug security functions
- Session management with configurable timeouts
- OTP verification for account security
- File upload restrictions (16MB limit)
- CSRF protection through Flask's built-in mechanisms

### File Management
- Static file serving for CSS, JavaScript, and images
- Upload directory management for user-generated content
- Template preview system for invitation designs

## External Dependencies

### Core Framework Dependencies
- **Flask**: Web framework with SQLAlchemy integration
- **Bootstrap 5**: Frontend UI framework via CDN
- **Font Awesome**: Icon library via CDN

### Email Services
- SMTP configuration ready for production email providers
- Currently using console output for development OTP delivery

### Database Support
- SQLite for local development
- PostgreSQL compatibility via DATABASE_URL environment variable
- Connection pooling and health checks configured

### Potential Integrations
- Email service providers (SendGrid, AWS SES, etc.) for production OTP delivery
- File storage services for user uploads and template assets
- SMS services for mobile verification
- Social media sharing APIs for invitation distribution