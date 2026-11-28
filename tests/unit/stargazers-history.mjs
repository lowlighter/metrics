import {test} from "node:test"
import assert from "node:assert/strict"
import {collectHistory} from "../../source/plugins/stargazers/history.mjs"

const week = date => Date.parse(date) / 1000
test("aggregates daily counts across repositories and pages within the requested range", async () => {
  const counts = {"2026-11-21": 0, "2026-11-22": 0, "2026-11-23": 0}
  const pages = []
  const rest = {request: async (_route, {page}) => {
    pages.push(page)
    return page === 1
      ? {data: [{week: week("2026-11-22"), days: [1, 2, 3, 0, 0, 0, 0]}], headers: {link: '<next>; rel="next"'}}
      : {data: [{week: week("2026-11-15"), days: [0, 0, 0, 0, 0, 0, 4]}], headers: {link: '<next>; rel="next"'}}
  }}
  for (const repository of ["a", "b"])
    await collectHistory(rest, {owner: "example", repository}, counts)
  assert.deepEqual(counts, {"2026-11-21": 8, "2026-11-22": 2, "2026-11-23": 4})
  assert.deepEqual(pages, [1, 2, 1, 2])
})
test("rejects malformed history instead of rendering false zeros", async () => {
  await assert.rejects(collectHistory({request: async () => ({data: [{week: 0, days: []}]})}, {owner: "example", repository: "a"}, {"2026-11-21": 0}), /Invalid star history week/)
})
