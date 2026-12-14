const app = require("../server/index.cjs");

module.exports = function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/backend") {
    const endpoint = url.searchParams.get("endpoint") ?? req.query?.endpoint;
    req.url = "/api/" + (endpoint ?? "");
  }
  return app(req, res);
};
