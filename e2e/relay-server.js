// A local stand-in for the public MQTT servers.
import { createServer } from 'node:http';
import { Aedes } from 'aedes';
import { createWebSocketStream, WebSocketServer } from 'ws';

const broker = await Aedes.createBroker();
const server = createServer((_, res) => res.end('ok'));
new WebSocketServer({ server }).on('connection', (ws) => {
  const stream = createWebSocketStream(ws);
  stream.on('error', () => {});
  broker.handle(stream);
});
server.listen(9101, '0.0.0.0');
