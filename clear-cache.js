const args = process.argv;
const portIndex = args.indexOf("--port");
const port = portIndex !== -1 ? args[portIndex + 1] : 3000;

fetch(`http://localhost:${port}/__clear-cache`, { method: "POST" })
  .then((res) => {
    if (!res.ok) throw new Error(`status ${res.status}`);
    console.log("Cache cleared!");
  })
  .catch((err) => {
    console.error(`Could not clear the cache (is the server running on port ${port}?):`, err.message);
    process.exit(1);
  });
