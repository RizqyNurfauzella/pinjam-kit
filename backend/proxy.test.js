const test = require("node:test");
const assert = require("node:assert/strict");
process.env.TRUSTED_PROXY_IP = "127.0.0.1";
const server = require("./server");

test("Proxy tepercaya memisahkan alamat klien dan mengabaikan awalan palsu", async (t) => {
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  t.after(() => server.close());
  async function address(chain) {
    return new Promise((resolve, reject) => {
      server.once("request", (req) => resolve(req.ip));
      fetch("http://127.0.0.1:" + server.address().port + "/api/auth/session", {
        headers: { "X-Forwarded-For": chain },
      }).then((res) => res.text()).catch(reject);
    });
  }
  assert.equal(await address("192.0.2.10"), "192.0.2.10");
  assert.equal(await address("192.0.2.10, 192.0.2.11"), "192.0.2.11");
});
