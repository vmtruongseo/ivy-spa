const { NFC } = require('nfc-pcsc');
const WebSocket = require('ws');

const PORT = 3001;
const wss = new WebSocket.Server({ port: PORT });
const nfc = new NFC();

console.log(`🔌 IVY NFC Bridge running on ws://localhost:${PORT}`);

let activeReaders = new Map();

// Handle WebSocket Connections
wss.on('connection', (ws) => {
    console.log('💻 Web Client connected');

    ws.send(JSON.stringify({ type: 'status', message: 'Connected to Bridge' }));

    // Send currently connected readers
    activeReaders.forEach((reader, name) => {
        ws.send(JSON.stringify({ type: 'reader_attached', name }));
    });

    ws.on('close', () => {
        console.log('💻 Web Client disconnected');
    });
});

// Broadcast to all connected clients
function broadcast(data) {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

// NFC Events
nfc.on('reader', (reader) => {
    console.log(`🆔 Reader detected: ${reader.name}`);
    activeReaders.set(reader.name, reader);
    broadcast({ type: 'reader_attached', name: reader.name });

    reader.on('card', (card) => {
        console.log(`💳 Card detected! UID: ${card.uid}`);
        broadcast({ 
            type: 'card_detected', 
            uid: card.uid,
            atr: card.atr 
        });
    });

    reader.on('card.off', (card) => {
        console.log(`👋 Card removed`);
        broadcast({ type: 'card_removed' });
    });

    reader.on('error', (err) => {
        console.error(`❌ Reader error:`, err);
        broadcast({ type: 'error', message: err.message });
    });

    reader.on('end', () => {
        console.log(`🚫 Reader removed: ${reader.name}`);
        activeReaders.delete(reader.name);
        broadcast({ type: 'reader_detached', name: reader.name });
    });
});

nfc.on('error', (err) => {
    console.error('❌ NFC Service Error:', err);
});
