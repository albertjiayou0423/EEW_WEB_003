import express from 'express';
import http from 'http';
import WebSocket from 'ws';

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 8080;

// A set to store all connected frontend clients
const clients = new Set<WebSocket>();

// List of upstream WebSocket endpoints to connect to
const upstreamUrls = [
    'wss://ws-api.wolfx.jp/jma_eew',
    'wss://ws-api.wolfx.jp/sc_eew',
    'wss://ws-api.wolfx.jp/cenc_eew',
    'wss://ws-api.wolfx.jp/fj_eew'
];

// Function to broadcast a message to all connected frontend clients
const broadcast = (message: string) => {
    clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
};

// Function to connect to an upstream WebSocket source
const connectToUpstream = (url: string) => {
    console.log(`Attempting to connect to upstream: ${url}`);
    const upstreamSocket = new WebSocket(url);

    upstreamSocket.on('open', () => {
        console.log(`Successfully connected to upstream: ${url}`);
    });

    upstreamSocket.on('message', (data) => {
        const message = data.toString();
        // When we receive a message from upstream, broadcast it to our clients
        broadcast(message);
    });

    upstreamSocket.on('close', () => {
        console.log(`Disconnected from upstream: ${url}. Reconnecting in 10 seconds...`);
        // Attempt to reconnect after a delay
        setTimeout(() => connectToUpstream(url), 10000);
    });

    upstreamSocket.on('error', (error) => {
        console.error(`Error with upstream connection ${url}:`, error.message);
        // The 'close' event will usually fire after an error, triggering reconnection logic.
    });
};

// Handle new frontend client connections
wss.on('connection', (ws) => {
    console.log('New client connected.');
    clients.add(ws);

    ws.on('close', () => {
        console.log('Client disconnected.');
        clients.delete(ws);
    });

    ws.on('error', (error) => {
        console.error('An error occurred with a client connection:', error.message);
        clients.delete(ws);
    });
});

// Start connecting to all upstream sources
upstreamUrls.forEach(connectToUpstream);

server.listen(PORT, () => {
    console.log(`WebSocket proxy server is listening on port ${PORT}`);
});
