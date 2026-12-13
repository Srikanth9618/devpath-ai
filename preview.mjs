import http from "node:http";
import fs from "node:fs";
http
  .createServer((req, res) => {
    const name =
      new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
    if (!/^[\w.-]+$/.test(name) || !name.includes("."))
      return res.writeHead(404).end();
    fs.readFile("dist/devpath/browser/" + name, (err, data) => {
      if (err) return res.writeHead(404).end();
      res.setHeader(
        "Content-Type",
        {
          js: "text/javascript",
          css: "text/css",
          html: "text/html",
          svg: "image/svg+xml",
        }[name.split(".").pop()] || "application/json",
      );
      res.end(data);
    });
  })
  .listen(4173, "127.0.0.1");
