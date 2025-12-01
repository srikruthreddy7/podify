# Contributing to Podcast Assist Web

First off, thank you for considering contributing to Podcast Assist! 🎉

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Pull Request Process](#pull-request-process)
- [Style Guide](#style-guide)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

## Code of Conduct

This project adheres to a Code of Conduct. By participating, you are expected to uphold this code. Please be respectful, inclusive, and considerate in all interactions.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/podify.git
   cd podify
   ```
3. **Add the upstream remote**:
   ```bash
   git remote add upstream https://github.com/srikruthreddy7/podify.git
   ```

## Development Setup

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Supabase account (for authentication and database)
- LiveKit account (optional, for voice assistant features)

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your values in `.env.local` (see README for details).

3. **Set up Supabase** (for full functionality):
   ```bash
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase db push
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Making Changes

### Branch Naming

Use descriptive branch names:
- `feature/add-sleep-timer` - New features
- `fix/audio-player-bug` - Bug fixes
- `docs/update-readme` - Documentation updates
- `refactor/simplify-state` - Code refactoring

### Creating a Branch

```bash
# Sync with upstream
git fetch upstream
git checkout main
git merge upstream/main

# Create your branch
git checkout -b feature/your-feature-name
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting, missing semicolons, etc.
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(player): add playback speed controls
fix(auth): resolve redirect loop on login
docs(readme): add deployment instructions
```

## Pull Request Process

1. **Update documentation** if you're changing functionality
2. **Run linting** before submitting:
   ```bash
   npm run lint
   ```
3. **Test your changes** locally
4. **Push your branch** and open a Pull Request
5. **Fill out the PR template** with:
   - Description of changes
   - Related issues (use `Fixes #123`)
   - Screenshots (for UI changes)
6. **Request review** from maintainers
7. **Address feedback** and update your PR as needed

### PR Checklist

- [ ] Code follows the project's style guide
- [ ] Self-reviewed my own code
- [ ] Added comments for complex logic
- [ ] Updated documentation if needed
- [ ] No new warnings or errors
- [ ] Tested on mobile and desktop viewports

## Style Guide

### TypeScript

- Use TypeScript for all new code
- Define types in `src/types/index.ts`
- Avoid `any` type - use `unknown` if type is truly unknown
- Use interfaces for object shapes, types for unions/primitives

### React

- Use functional components with hooks
- Keep components small and focused
- Use Framer Motion for animations
- Follow the established component patterns

### Styling

- Use Tailwind CSS for styling
- Follow the design system colors and spacing
- Maintain responsive design (mobile-first)
- Use CSS variables for theme values

### File Organization

```
src/
├── app/          # Next.js pages and API routes
├── components/   # Reusable React components
├── lib/          # Utilities and configuration
├── services/     # API service functions
├── store/        # Zustand state management
└── types/        # TypeScript type definitions
```

## Reporting Bugs

### Before Reporting

1. Check existing issues to avoid duplicates
2. Try to reproduce the bug on the latest version
3. Check browser console for errors

### Bug Report Template

When creating an issue, include:

```markdown
**Description**
A clear description of the bug.

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen.

**Actual Behavior**
What actually happens.

**Environment**
- Browser: [e.g., Chrome 120]
- OS: [e.g., macOS 14]
- Node version: [e.g., 18.17.0]

**Screenshots**
If applicable, add screenshots.
```

## Suggesting Features

### Feature Request Template

```markdown
**Problem**
Describe the problem or use case.

**Proposed Solution**
Describe your proposed solution.

**Alternatives Considered**
Other solutions you've considered.

**Additional Context**
Mockups, examples, or references.
```

## Questions?

Feel free to open a Discussion on GitHub if you have questions about contributing.

---

Thank you for contributing! 🙏

