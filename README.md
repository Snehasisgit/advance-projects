# Coachable Admin Dashboard

A comprehensive React-based admin dashboard for the Coachable platform, featuring user management, notification settings, payment configuration, and bulk communication tools.

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (version 18.0.0 or higher)
- **npm** (version 8.0.0 or higher) or **yarn** (version 1.22.0 or higher)
- **Git** (for version control)

### Step 1: Setup Project Structure

If files are not in the correct locations, run the setup script:

```bash
# Run the setup script to organize files
node setup-project.js
```

### Step 2: Install Dependencies

### Step 2: Install Dependencies

```bash
# Install all dependencies
npm install
```

If you need to install manually, use the package.json provided or run:

```bash
# Core dependencies
npm install react react-dom typescript
npm install tailwindcss@beta @tailwindcss/typography
npm install lucide-react
npm install class-variance-authority clsx tailwind-merge
npm install sonner@2.0.3 recharts react-hook-form@7.55.0 vaul

# Radix UI components (install all at once)
npm install @radix-ui/react-accordion @radix-ui/react-alert-dialog @radix-ui/react-aspect-ratio @radix-ui/react-avatar @radix-ui/react-checkbox @radix-ui/react-collapsible @radix-ui/react-context-menu @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-form @radix-ui/react-hover-card @radix-ui/react-label @radix-ui/react-menubar @radix-ui/react-navigation-menu @radix-ui/react-popover @radix-ui/react-progress @radix-ui/react-radio-group @radix-ui/react-scroll-area @radix-ui/react-select @radix-ui/react-separator @radix-ui/react-slider @radix-ui/react-switch @radix-ui/react-tabs @radix-ui/react-toast @radix-ui/react-toggle @radix-ui/react-toggle-group @radix-ui/react-tooltip @radix-ui/react-toolbar

# Additional UI libraries
npm install cmdk input-otp react-day-picker date-fns embla-carousel-react react-resizable-panels
```

### Step 3: Run the Application

```bash
# Start the development server
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

After setup, your project structure should look like:

```
coachable-admin/
├── public/
│   ├── index.html
│   ├── manifest.json
│   └── favicon.ico
├── src/
│   ├── App.tsx
│   ├── index.tsx
│   ├── components/
│   │   ├── ui/           # Shadcn UI components
│   │   ├── figma/        # Figma-specific components
│   │   └── [other components]
│   ├── styles/
│   │   └── globals.css
│   └── guidelines/
│       └── Guidelines.md
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## ⚙️ Configuration Files

#### 4.1 Update `tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

#### 4.2 Update `src/index.tsx`

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/globals.css';
import App from './App';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

#### 4.3 Update `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": [
      "dom",
      "dom.iterable",
      "esnext"
    ],
    "allowJs": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": [
    "src"
  ]
}
```

### Step 5: Add All Component Files

Copy all the component files from the provided structure into your `src` directory:

1. **Main Components**: Copy all `.tsx` files into `src/components/`
2. **UI Components**: Copy all files from the `ui` folder into `src/components/ui/`
3. **Styles**: Copy `globals.css` into `src/styles/`
4. **Root Component**: Copy `App.tsx` into `src/`

### Step 6: Install Additional UI Component Dependencies

```bash
# Additional Radix UI components for full functionality
npm install @radix-ui/react-context-menu
npm install @radix-ui/react-toolbar
npm install @radix-ui/react-form
npm install cmdk
npm install input-otp
npm install react-day-picker
npm install date-fns
npm install embla-carousel-react
npm install react-resizable-panels
```

### Step 7: Environment Setup

Create a `.env` file in the root directory:

```bash
# .env
REACT_APP_API_URL=https://your-api-url.com/api/v1
REACT_APP_LOGO_URL=https://admin.coachable-app.com/images/logo.jpeg
```

### Step 8: Package.json Scripts

Ensure your `package.json` has these scripts:

```json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject",
    "lint": "eslint src --ext .ts,.tsx",
    "type-check": "tsc --noEmit"
  }
}
```

### Step 9: Run the Project

```bash
# Start the development server
npm start

# The app will open at http://localhost:3000
```

## 🔧 Development Workflow

### Running in Development Mode

```bash
# Start development server with hot reload
npm start

# Run type checking
npm run type-check

# Build for production
npm run build
```

### Testing Credentials

The app includes mock authentication. Use any phone number with any password to log in during development.

### API Integration

To connect to your backend:

1. Replace mock API calls in components with real endpoints
2. Update the `REACT_APP_API_URL` in your `.env` file
3. Add authentication headers to API requests
4. Handle error states and loading states appropriately

## 📦 Production Build

### Build for Production

```bash
# Create optimized production build
npm run build

# The build folder will contain the production-ready files
```

### Deployment Options

#### Netlify
```bash
# Build command: npm run build
# Publish directory: build
```

#### Vercel
```bash
npx vercel --prod
```

#### Traditional Web Server
Upload the contents of the `build` folder to your web server.

## 🎨 Customization

### Branding
- Update logo URLs in components
- Modify color schemes in `globals.css`
- Update company name references throughout components

### Adding New Features
1. Create new components in `src/components/`
2. Add routes to `Dashboard.tsx`
3. Update navigation menu items
4. Add API integration points

## 🚨 Common Issues & Solutions

### Issue: "Could not find a required file. Name: index.html"
**Solution**: 
1. Ensure you have a `public/index.html` file
2. Run `node setup-project.js` to organize files
3. Make sure you're in the correct project directory

### Issue: Files in wrong locations
**Solution**: Run the setup script: `node setup-project.js`

### Issue: Module not found errors
**Solution**: 
1. Run `npm install` to install all dependencies
2. Check that files are in `src/` directory, not root
3. Restart the development server

### Issue: Tailwind styles not loading
**Solution**: Ensure `globals.css` is imported in `src/index.tsx`

### Issue: TypeScript errors
**Solution**: Run `npm run type-check` and fix type issues

### Issue: Component imports failing
**Solution**: 
1. Check file paths are relative to `src/` directory
2. Ensure all dependencies are installed
3. Verify component files exist in `src/components/`

### Issue: Build fails
**Solution**: 
1. Check for unused imports and TypeScript errors
2. Ensure all files are in `src/` directory
3. Run `npm run build` for detailed error messages

## 📖 Documentation

- [Component Architecture](./guidelines/Guidelines.md)
- [API Integration Guide](./docs/api-integration.md)
- [Deployment Guide](./docs/deployment.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.