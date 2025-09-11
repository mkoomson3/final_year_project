#!/bin/bash

# Development startup script for Fashion E-commerce App
# This script starts both frontend and backend servers

echo "🚀 Starting Fashion E-commerce Development Environment"
echo "======================================================="

# Kill any existing processes on the ports
echo "🔄 Cleaning up existing processes..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true
sleep 2

# Start backend server
echo "🖥️  Starting backend server on port 3001..."
NODE_ENV=development node -r dotenv/config server.js &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Test backend connectivity
echo "🔍 Testing backend connectivity..."
if curl -s http://localhost:3001/api/health > /dev/null; then
    echo "✅ Backend is running on http://localhost:3001"
else
    echo "❌ Backend failed to start"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# Start frontend server
echo "🎨 Starting frontend server on port 3000..."
npm start &
FRONTEND_PID=$!

echo ""
echo "🎉 Development environment started successfully!"
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all servers"

# Handle cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
    lsof -ti:3001 | xargs kill -9 2>/dev/null || true
    echo "✅ All servers stopped"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Wait for servers to run
wait
