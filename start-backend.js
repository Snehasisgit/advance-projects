const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Coachable Backend Server...\n');

// Check if backend directory exists
const backendPath = path.join(__dirname, 'backend');
if (!fs.existsSync(backendPath)) {
  console.log('❌ Backend directory not found!');
  console.log('Make sure you have the backend folder in your project root.');
  process.exit(1);
}

// Check if backend package.json exists
const backendPackageJson = path.join(backendPath, 'package.json');
if (!fs.existsSync(backendPackageJson)) {
  console.log('❌ Backend package.json not found!');
  console.log('Backend setup appears to be incomplete.');
  process.exit(1);
}

// Check if node_modules exists in backend
const backendNodeModules = path.join(backendPath, 'node_modules');
if (!fs.existsSync(backendNodeModules)) {
  console.log('📦 Installing backend dependencies...');
  const install = spawn('npm', ['install'], { 
    cwd: backendPath, 
    stdio: 'inherit',
    shell: true 
  });
  
  install.on('close', (code) => {
    if (code === 0) {
      console.log('✅ Backend dependencies installed successfully!');
      startBackend();
    } else {
      console.log('❌ Failed to install backend dependencies');
      process.exit(1);
    }
  });
} else {
  startBackend();
}

function startBackend() {
  console.log('🔥 Starting backend server on port 3001...\n');
  
  const backend = spawn('npm', ['run', 'dev'], { 
    cwd: backendPath, 
    stdio: 'inherit',
    shell: true 
  });
  
  backend.on('close', (code) => {
    console.log(`\n🛑 Backend server stopped with code ${code}`);
  });
  
  backend.on('error', (error) => {
    console.log('❌ Failed to start backend server:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('   1. Make sure you have Node.js installed');
    console.log('   2. Check if port 3001 is available');
    console.log('   3. Review backend/.env configuration');
  });
  
  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down backend server...');
    backend.kill('SIGINT');
    process.exit(0);
  });
}