const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("./index.cjs");

test("movie requests still return results without GPT", async t => {
  const request = global.fetch;
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  t.after(() => server.close());
  delete process.env.OPENAI_API_KEY;
  process.env.TMDB_READ_TOKEN = "mock";
  let last;
  t.mock.method(global, "fetch", async input => {
    last = new URL(input);
    if (last.hostname === "identitytoolkit.googleapis.com") return Response.json({ users: [{localId:"mock"}] });
    if (last.pathname.endsWith("/search/multi")) return Response.json({results:[]});
    if (last.pathname.endsWith("/genre/movie/list")) return Response.json({genres:[]});
    return Response.json({results:[{id:42,name:"Tom Hanks"}]});
  });
  for (const [query, expected] of [
    ["suggest me some comedy movies", "with_genres=35"],
    ["scary Tamil movies from 2022", "with_original_language=ta&primary_release_year=2022&with_genres=27"],
    ["movies starring Tom Hanks", "with_cast=42"],
    ["movies like Inception", "movie/42/recommendations"],
    ["something to cheer me up", "with_genres=35"],
    ["surprise me", "movie/popular"],
  ]) {
    const response = await request("http://127.0.0.1:" + server.address().port + "/api/recommendations", {
      method:"POST", headers:{authorization:"Bearer mock","content-type":"application/json"},
      body:JSON.stringify({query, language:"en"}),
    });
    const data = await response.json();
    assert.equal(data.movies[0].id,42);
    assert.ok(last.href.includes(expected),query);
    assert.equal(data.source,expected === "movie/popular" ? "popular" : "catalog");
  }
});
