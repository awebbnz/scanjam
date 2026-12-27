// The small part of MQTT 3.1.1 we need, over a WebSocket: connect, subscribe, publish (QoS 0).
const KEEPALIVE_S = 30;
const utf8 = new TextEncoder();
const text = (s) => { const b = utf8.encode(s); return [b.length >> 8, b.length & 255, ...b]; };

function packet(type, body) {
  const size = [];
  let n = body.length;
  do { size.push((n % 128) | (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n);
  return Uint8Array.from([type, ...size, ...body]);
}

/** Calls onReady once subscribed, onMessage(bytes) per message, and onClose once at the end. */
export function mqttClient(url, topic, { onReady, onMessage, onClose }) {
  const ws = new WebSocket(url, 'mqtt');
  ws.binaryType = 'arraybuffer';
  let buffer = new Uint8Array(0);
  let ping;
  let closed = false;
  let heard = Date.now();

  const close = () => {
    if (closed) return;
    closed = true;
    clearInterval(ping);
    ws.close();
    onClose();
  };

  ws.onopen = () => {
    const id = `sj${Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('')}`;
    ws.send(packet(0x10, [...text('MQTT'), 4, 2, 0, KEEPALIVE_S, ...text(id)]));
    ping = setInterval(() => {
      if (Date.now() - heard > KEEPALIVE_S * 1000) close();
      else ws.send(packet(0xc0, []));
    }, 10_000);
  };
  ws.onerror = close;
  ws.onclose = close;
  ws.onmessage = ({ data }) => {
    heard = Date.now();
    // One WebSocket message can hold part of a packet, or several.
    const joined = new Uint8Array(buffer.length + data.byteLength);
    joined.set(buffer);
    joined.set(new Uint8Array(data), buffer.length);
    buffer = joined;
    while (buffer.length >= 2 && !closed) {
      let size = 0;
      let at = 1;
      let more = true;
      while (more) {
        if (at >= buffer.length) return;
        if (at > 4) { close(); return; }
        size += (buffer[at] & 127) * 128 ** (at - 1);
        more = buffer[at++] > 127;
      }
      if (buffer.length < at + size) return;
      const type = buffer[0] >> 4;
      const body = buffer.slice(at, at + size);
      buffer = buffer.slice(at + size);
      if (type === 2) {
        if (body[1] !== 0) close();
        else ws.send(packet(0x82, [0, 1, ...text(topic), 0]));
      } else if (type === 9) {
        if (body[2] === 0x80) close();
        else onReady();
      } else if (type === 3) onMessage(body.slice(2 + (body[0] << 8) + body[1]));
    }
  };

  return {
    publish: (to, bytes) => { if (!closed && ws.readyState === 1) ws.send(packet(0x30, [...text(to), ...bytes])); },
    close,
  };
}
