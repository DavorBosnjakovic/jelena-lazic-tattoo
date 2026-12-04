// Mali zaseban worker: svakog 1. u mjesecu u 09:00 UTC pozove podsjetnik
// za popuste na glavnom sajtu.
//
// Zasto zaseban: OpenNext worker izvozi samo `fetch`, nema `scheduled`
// handler, pa cron trigger ne moze stajati na njemu. Ovaj radi isto
// sto je radio `crons` iz vercel.json.

export default {
  async scheduled(event, env, ctx) {
    const url = `${env.SITE_URL}/api/referral/cron`

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
    })

    const body = await response.text()

    if (!response.ok) {
      console.error(`cron ${response.status}: ${body}`)
      return
    }

    console.log(`cron ok: ${body}`)
  },
}
