# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

We take security vulnerabilities seriously. If you discover a security issue, please report it responsibly.

### How to Report

1. **Do NOT** open a public GitHub issue for security vulnerabilities
2. Email the maintainers directly or use GitHub's private vulnerability reporting feature
3. Include as much detail as possible:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

### What to Expect

- **Acknowledgment**: We'll acknowledge receipt within 48 hours
- **Updates**: We'll provide status updates every 5 business days
- **Resolution**: We aim to resolve critical issues within 30 days
- **Credit**: We'll credit you in the release notes (unless you prefer anonymity)

## Security Best Practices for Contributors

### Environment Variables

- Never commit `.env` files or any file containing secrets
- Use `.env.example` as a template (with placeholder values only)
- All sensitive values should be loaded from environment variables

### Authentication

- All routes are protected by default (except `/auth/*` and public APIs)
- User data is protected by Row Level Security (RLS) in Supabase
- Sessions are managed via secure HTTP-only cookies

### API Security

- Edge Functions validate authentication tokens
- CORS headers are properly configured
- Rate limiting is handled by Supabase

### Database Security

- All tables have Row Level Security (RLS) enabled
- Users can only access their own data
- Database credentials are never exposed to the client

## Security Features

- ✅ Google OAuth (no password storage)
- ✅ Row Level Security on all tables
- ✅ Secure session management (HTTP-only cookies)
- ✅ CORS protection on API routes
- ✅ Environment-based configuration
- ✅ No sensitive data in client-side code

