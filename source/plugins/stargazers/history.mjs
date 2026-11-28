const day = 86400000

// GitHub returns weeks newest first, with daily counts starting on Sunday.
export async function collectHistory(rest, {owner, repository}, increments) {
  const start = Object.keys(increments)[0]
  if (!start)
    return
  for (let page = 1; ; page++) {
    const {data: weeks, headers} = await rest.request("GET /repos/{owner}/{repo}/stargazers/history", {owner, repo: repository, per_page: 100, page})
    if (!Array.isArray(weeks))
      throw new Error(`Invalid star history for ${owner}/${repository}`)
    for (const {week, days} of weeks) {
      if (!Number.isFinite(week) || !Array.isArray(days) || days.length !== 7 || days.some(count => !Number.isSafeInteger(count) || count < 0))
        throw new Error(`Invalid star history week for ${owner}/${repository}`)
      for (let i = 0; i < days.length; i++) {
        const date = new Date(week * 1000 + i * day).toISOString().slice(0, 10)
        if (Object.hasOwn(increments, date))
          increments[date] += days[i]
      }
    }
    if (!weeks.length || new Date(weeks.at(-1).week * 1000).toISOString().slice(0, 10) <= start || !/rel="next"/.test(headers?.link ?? ""))
      break
  }
}
