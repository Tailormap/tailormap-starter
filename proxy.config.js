const { proxy } = require('@tailormap-viewer/setup/proxy.config.factory');

// Proxies to a backend on localhost (with environment variable PROXY_USE_LOCALHOST=true) or on a remote host

module.exports = {
  '/api': proxy(process.env.PROXY_REMOTE || 'starter.tailormap.nl', 8080),
};
