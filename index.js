const http = require("node:http");

const NodeCache = require("node-cache")

const cache = new NodeCache({
  stdTTL: 1800 // 1/2 hour
});


const args = process.argv;

const portIndex = args.indexOf('--port');
const originIndex = args.indexOf('--origin');

const origin = args[originIndex + 1]
const port = args[portIndex + 1]


const startServer = () => {

  const server = http.createServer(async (req, res) => {

    if(req.method === "POST" && req.url === "/__clear-cache") {
      cache.flushAll()
      res.writeHead(200, { "Content-Type": "application/json" })
      res.end(JSON.stringify({ cleared: true }))
      return
    }

    if(req.method === "GET") {

      const cachedItem = cache.get(req.url)

      let item;
      let cacheType;
      if(!cachedItem) {
        const response = await fetch(`${origin}${req.url}`)
        const data = await response.json()
        const stringifiedData = JSON.stringify(data)

        cache.set(req.url, stringifiedData);
        item = stringifiedData;
        cacheType = "MISS"
      } else {
        item = cachedItem
        cacheType = "HIT";
      }
      res.writeHead(200, {
        "X-Cache": cacheType,
        "Content-Type": "application/json"
      })

      
      res.end(item)

    }

  })

  
  server.listen(port, () => {
    console.log(`Server running on port ${port}`)
  })

}

if(portIndex !== -1 && originIndex !== -1) {
  startServer()
}


module.exports = {
  cache,
}