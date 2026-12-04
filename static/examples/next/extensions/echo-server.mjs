import http from 'node:http';

// Local tutorial endpoint. Use synthetic data; the server does not persist requests.
http.createServer(async (request, response) => {
  if (request.method !== 'POST' || request.url !== '/action') {
    response.writeHead(404).end();
    return;
  }
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > 65536) throw new Error('Request exceeds tutorial limit');
      chunks.push(chunk);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    response.writeHead(200, {'Content-Type': 'application/json'});
    response.end(JSON.stringify({
      count: body.zero, enabled: body.off, empty: body.empty,
      nothing: body.nothing, nested: body.nested, current: body.current,
    }));
  } catch {
    response.writeHead(400, {'Content-Type': 'application/json'});
    response.end('{"error":"Invalid tutorial request"}');
  }
}).listen(18089, '0.0.0.0', () => console.log('Tutorial echo endpoint on port 18089'));
