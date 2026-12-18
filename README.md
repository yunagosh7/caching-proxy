# Caching Proxy

A proxy server with an in-memory cache. It forwards `GET` requests to an origin server and stores the response. If the same request is made again, it returns the cached response instead of contacting the origin.

Based on: https://roadmap.sh/projects/caching-server

## Requirements

- Node.js 18 or higher (uses native `fetch`)

## Installation

```bash
npm install
```

## Usage

### Start the proxy

```bash
node index.js --port <number> --origin <url>
```

- `--port`: port the proxy runs on.
- `--origin`: URL of the server requests are forwarded to.

Example:

```bash
node index.js --port 3000 --origin http://dummyjson.com
```

A request to `http://localhost:3000/products/1` is forwarded to `http://dummyjson.com/products/1`.

### The `X-Cache` header

Every response includes a header that tells you where it came from:

| Value | Meaning |
| --- | --- |
| `X-Cache: MISS` | The response came from the origin server and was stored in the cache. |
| `X-Cache: HIT` | The response came from the cache. |

```bash
curl -i localhost:3000/products/1   # X-Cache: MISS
curl -i localhost:3000/products/1   # X-Cache: HIT
```

### Clear the cache

With the proxy running, in another terminal:

```bash
node clear-cache.js
```

If the proxy runs on a different port:

```bash
node clear-cache.js --port 4000
```

After clearing, the next request returns `MISS` again.

## How it works

- The cache is an in-memory `node-cache` with a 30-minute TTL. The key is the request URL (`req.url`, including the query string).
- Only `GET` requests are cached, and the origin is assumed to respond with JSON.
- The cache lives in the proxy process's memory, so `clear-cache.js` cannot flush it directly. Instead, it sends `POST /__clear-cache` to the running server, which calls `flushAll()` on its own cache.
- Restarting the proxy empties the cache.

## Limitations

- `GET` requests and JSON responses only.
- Origin headers and status codes are not forwarded or cached (the proxy always responds `200`).
- The `/__clear-cache` endpoint has no authentication, so it is not meant to be exposed on a public network.
