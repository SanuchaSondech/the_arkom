const http = require('http');

http.get('http://localhost:9222/json', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const list = JSON.parse(data);
      console.log('Open targets in chrome:', list);
      const page = list.find(p => p.type === 'page');
      if (page) {
        console.log('Found page ws:', page.webSocketDebuggerUrl);
      }
    } catch (e) {
      console.error(e);
    }
  });
}).on('error', (err) => {
  console.error('Failed to connect to CDP:', err.message);
});
