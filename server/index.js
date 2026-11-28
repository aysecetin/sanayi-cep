import http from "node:http";
import { handleRequest } from "./app.js";

const port = Number(process.env.PORT || 4174);

const server = http.createServer((request, response) => handleRequest(request, response));

server.listen(port, "127.0.0.1", () => {
  console.log(`Sanayi Cep API http://127.0.0.1:${port} adresinde çalışıyor`);
});
