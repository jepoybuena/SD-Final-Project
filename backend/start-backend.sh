#!/bin/bash
# DonateHub Backend - Quick Start Script for macOS/Linux

echo "============================================"
echo "DonateHub Backend - Quick Start"
echo "============================================"
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed"
    echo "Download from: https://nodejs.org"
    exit 1
fi

echo "✓ Node.js is installed"
echo

# Navigate to script directory
cd "$(dirname "$0")"

# Check if .env exists
if [ ! -f .env ]; then
    echo "ERROR: .env file not found"
    echo
    echo "Please follow these steps:"
    echo "1. Copy .env.example to .env"
    echo "   Command: cp .env.example .env"
    echo
    echo "2. Edit .env and add your MongoDB connection string:"
    echo "   - Option A (Recommended): Use MongoDB Atlas (cloud)"
    echo "     Go to: https://www.mongodb.com/cloud/atlas"
    echo "   - Option B: Use local MongoDB"
    echo "     Make sure mongod is running"
    echo
    echo "3. Then run this script again"
    echo
    exit 1
fi

echo "✓ .env file found"
echo

# Check if node_modules exists
if [ ! -d node_modules ]; then
    echo "Installing dependencies... this may take a minute"
    npm install
    if [ $? -ne 0 ]; then
        echo "ERROR: Failed to install dependencies"
        exit 1
    fi
fi

echo "✓ Dependencies installed"
echo

# Start the server
echo "============================================"
echo "Starting DonateHub Backend..."
echo "============================================"
echo
echo "Server will run on: http://localhost:5000"
echo "API Documentation: http://localhost:5000/api"
echo
echo "To stop the server, press Ctrl+C"
echo

npm run dev
