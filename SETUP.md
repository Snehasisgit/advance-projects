# Coachable Admin Dashboard Setup

## Node Version Requirement
**Use Node.js 18 LTS or 20 LTS** for best compatibility:

```bash
# Check current version
node --version

# Install Node 18 LTS (recommended)
nvm install 18
nvm use 18

# Or Node 20 LTS
nvm install 20  
nvm use 20
```

## Quick Setup (Automated)
```bash
node cleanup-and-install.js
npm start
```

## Manual Setup (if script fails)

### 1. Fix File Structure
```bash
# Remove duplicates
rm App.tsx                    # Keep src/App.tsx
rm -rf styles/               # Keep src/styles/ 
rm -rf guidelines/           # Not needed

# Move components to src/
mv components/ src/components/
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm start
```

## Troubleshooting

### If imports fail:
1. Make sure all components are in `src/components/`
2. Check that `src/App.tsx` imports use `"./components/"`
3. Ensure `src/index.tsx` imports CSS from `"./styles/globals.css"`

### If Tailwind doesn't work:
1. Verify `tailwind.config.js` exists in root
2. Check that `src/styles/globals.css` has the @theme definitions

### Common Errors:
- **"Cannot resolve './components/..."**: Components not in src/components/
- **"Module not found"**: Missing dependencies, run `npm install`
- **Tailwind classes not working**: CSS file path incorrect in src/index.tsx

## Project Structure (Correct)
```
src/
├── App.tsx                 # Main app component
├── index.tsx              # Entry point
├── components/            # All components here
│   ├── ui/               # Shadcn components
│   └── figma/            # Protected components
└── styles/
    └── globals.css       # Tailwind + custom styles
```