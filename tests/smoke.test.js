import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { ARCHETYPES, HYBRID_IMAGE } from "../js/data/quizData.js";

const servedFiles = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/css/variables.css", ["css/variables.css", "text/css; charset=utf-8"]],
  ["/css/main.css", ["css/main.css", "text/css; charset=utf-8"]],
  ["/css/animations.css", ["css/animations.css", "text/css; charset=utf-8"]],
  ["/js/main.js", ["js/main.js", "text/javascript; charset=utf-8"]],
  ["/js/data/quizData.js", ["js/data/quizData.js", "text/javascript; charset=utf-8"]],
  ["/js/core/scoringEngine.js", ["js/core/scoringEngine.js", "text/javascript; charset=utf-8"]],
  ["/js/services/apiService.js", ["js/services/apiService.js", "text/javascript; charset=utf-8"]]
]);

const characterImages = [
  ...ARCHETYPES,
  { name: "ADN híbrido", image: HYBRID_IMAGE }
].map(({ name, image }) => {
  const path = new URL(image, "http://localhost").pathname;
  const file = image.replace(/^\.\//, "");
  servedFiles.set(path, [file, "image/jpeg"]);
  return { name, path };
});

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const file = servedFiles.get(pathname);
  if (request.method !== "GET" || !file) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  try {
    const body = await readFile(new URL(`../${file[0]}`, import.meta.url));
    response.writeHead(200, { "Content-Type": file[1] });
    response.end(body);
  } catch (error) {
    response.writeHead(500);
    response.end("Unable to read local test fixture");
    console.error(error);
  }
});

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function runSmokeTests() {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const fetchPath = (path) => fetch(new URL(path, baseUrl));

  try {
    const entry = await fetchPath("/");
    const html = await entry.text();
    assert(entry.status === 200, "La página de entrada debe responder 200.");
    assert(entry.headers.get("content-type").startsWith("text/html"), "La entrada debe tener MIME HTML.");
    assert(html.includes('<script type="module" src="./js/main.js"></script>'), "La entrada debe cargar el controlador.");

    for (const [path, [, contentType]] of servedFiles) {
      if (path === "/") continue;
      const response = await fetchPath(path);
      assert(response.status === 200, `${path} debe responder 200.`);
      assert(response.headers.get("content-type").startsWith(contentType.split(";")[0]), `${path} debe tener MIME correcto.`);
      const body = contentType.startsWith("image/")
        ? await response.arrayBuffer()
        : await response.text();
      assert((typeof body === "string" ? body.length : body.byteLength) > 0, `${path} no debe estar vacío.`);
    }

    const missing = await fetchPath("/missing.js");
    assert(missing.status === 404, "Una ruta inexistente debe responder 404.");
    console.log(`✓ smoke HTTP local: entrada, ${servedFiles.size - 1} recursos (incluidas ${characterImages.length} imágenes) y ruta inexistente`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

runSmokeTests().catch((error) => {
  console.error("✗ smoke HTTP local", error);
  const finish = () => {
    process.exitCode = 1;
  };
  if (server.listening) server.close(finish);
  else finish();
});
