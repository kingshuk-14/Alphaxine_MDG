# AlphaXine Frontend

React 19.1.0 + Vite 6.3.5 single-page application with Tailwind CSS styling and Zustand state management.

## Project Setup

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Dependencies
- **UI Framework**: React 19.1.0
- **Build Tool**: Vite 6.3.5
- **Router**: React Router 7.6.2
- **State Management**: Zustand 5.0.7
- **Styling**: Tailwind CSS 3.4.3
- **CSS Processing**: PostCSS, Autoprefixer

### Directory Structure

```
frontend/
├── src/
│   ├── components/          # Reusable React components
│   ├── pages/               # Page components for routing
│   ├── store/               # Zustand stores for state management
│   ├── styles/              # Global styles and Tailwind CSS
│   ├── main.jsx             # Application entry point
│   └── App.jsx              # Root component
├── public/                  # Static assets
├── index.html              # HTML template
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── postcss.config.js       # PostCSS configuration
├── package.json            # Dependencies and scripts
└── .gitignore              # Git ignore rules
```

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 3. Build for Production
```bash
npm run build
```

This creates optimized production files in the `dist/` directory.

## Development

### Project Structure Best Practices

```
src/
├── components/
│   ├── common/              # Shared components (Header, Footer, etc.)
│   ├── layout/              # Layout components
│   └── [feature]/           # Feature-specific components
├── pages/
│   ├── Home.jsx
│   ├── NotFound.jsx
│   └── index.js             # Export all pages
├── store/
│   ├── useAuthStore.js      # Auth state example
│   └── useAppStore.js       # App state example
├── styles/
│   ├── globals.css          # Global styles
│   └── variables.css        # CSS variables
├── utils/
│   ├── api.js               # API client
│   └── helpers.js           # Utility functions
└── main.jsx                 # Entry point
```

### Create a Zustand Store

Example store (`src/store/useAuthStore.js`):
```javascript
import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: () => set({ user: null }),
}));

export default useAuthStore;
```

### Use Zustand in Components

```javascript
import useAuthStore from '@/store/useAuthStore';

function Profile() {
  const { user, logout } = useAuthStore();
  
  return (
    <div>
      <h1>Hello, {user?.name}</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### API Integration

The frontend is configured to proxy API requests to `http://localhost:8080/api`.

Example API call:
```javascript
// src/utils/api.js
const API_BASE = '/api';

export const getUsers = async () => {
  const response = await fetch(`${API_BASE}/users`);
  return response.json();
};
```

### Tailwind CSS

Customize styling in `tailwind.config.js`:
- Extend colors, spacing, and other theme properties
- Configure plugins (typography, forms included)

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build locally
npm run lint         # Run ESLint (if configured)
```

## Browser Support

Works with all modern browsers supporting ES2020+

## Production Build

```bash
npm run build
npm run preview     # Test the build locally
```

The `dist/` folder contains production-ready files for deployment.

## Environment Variables

Create `.env` and `.env.local` files in the root:
```
VITE_API_URL=http://localhost:8080/api
```

Access in code:
```javascript
const apiUrl = import.meta.env.VITE_API_URL;
```

## Useful Commands

```bash
npm install             # Install dependencies
npm update              # Update dependencies
npm audit              # Check for vulnerabilities
npm ls                 # List installed packages
```

## Troubleshooting

### Port Already in Use
Change the port in `vite.config.js`:
```javascript
server: {
  port: 5174,  // Change to another port
}
```

### Clear Cache
```bash
rm -rf node_modules package-lock.json
npm install
```

### Build Issues
```bash
npm run build          # Check build output for errors
npm run preview        # Test the production build
```

## Additional Notes

- Entry point: `src/main.jsx`
- HTML template: `index.html`
- Vite configuration: `vite.config.js`
- Tailwind configuration: `tailwind.config.js`
- Development port: 5173
- Production output: dist/
