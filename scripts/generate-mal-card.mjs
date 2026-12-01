import fs from "node:fs";
import path from "node:path";

const USERNAME = "Shishir3k";

const esc = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const truncate = (str = "", max = 38) =>
  str.length > max ? `${str.slice(0, max - 1)}…` : str;

async function main() {
  const res = await fetch(`https://api.jikan.moe/v4/users/${USERNAME}/full`);
  if (!res.ok) throw new Error(`Jikan API returned ${res.status}`);
  const { data } = await res.json();

  const a = data?.statistics?.anime ?? {};
  const days = Number(a.days_watched ?? 0).toFixed(1);
  const mean = Number(a.mean_score ?? 0).toFixed(2);
  const eps = Number(a.episodes_watched ?? 0).toLocaleString("en-US");
  const total = Number(a.total_entries ?? 0);

  const watching = Number(a.watching ?? 0);
  const completed = Number(a.completed ?? 0);
  const onHold = Number(a.on_hold ?? 0);
  const dropped = Number(a.dropped ?? 0);
  const ptw = Number(a.plan_to_watch ?? 0);

  const barTotal = Math.max(watching + completed + onHold + dropped + ptw, 1);
  const barWidth = 680;
  const wWatching = (watching / barTotal) * barWidth;
  const wCompleted = (completed / barTotal) * barWidth;
  const wOnHold = (onHold / barTotal) * barWidth;
  const wDropped = (dropped / barTotal) * barWidth;
  const wPtw = Math.max(0, barWidth - wWatching - wCompleted - wOnHold - wDropped);

  const favs = (data?.favorites?.anime ?? []).slice(0, 4);
  const favLines = favs.length
    ? favs
        .map(
          (f, i) =>
            `<text x="30" y="${258 + i * 20}" fill="#d4d4d4" font-size="12">` +
            `<tspan fill="#22c55e">[0${i + 1}]</tspan> ${esc(truncate(f.title, 58))}</text>`
        )
        .join("\n")
    : `<text x="30" y="258" fill="#737373" font-size="12">[INFO] Add favorite anime on MyAnimeList to display them here.</text>`;

  const svg = `<svg width="740" height="350" viewBox="0 0 740 350" fill="none" xmlns="http://www.w3.org/2000/svg">
  <style>
    text { font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, monospace; }
  </style>

  <!-- Terminal Frame -->
  <rect x="0.5" y="0.5" width="739" height="349" rx="6" fill="#0a0a0a" stroke="#262626"/>
  <rect x="1" y="1" width="738" height="34" rx="5" fill="#111111"/>
  <line x1="1" y1="35" x2="739" y2="35" stroke="#262626"/>

  <!-- Window Controls -->
  <circle cx="20" cy="18" r="4.5" fill="#22c55e"/>
  <circle cx="36" cy="18" r="4.5" fill="#525252"/>
  <circle cx="52" cy="18" r="4.5" fill="#262626"/>
  <text x="72" y="22" fill="#a3a3a3" font-size="12">shishir3k@myanimelist:~$ ./mal-stats --live</text>
  <text x="710" y="22" fill="#22c55e" font-size="11" text-anchor="end">SYNCED</text>

  <!-- KPI Cards -->
  <g transform="translate(30, 54)">
    <rect width="158" height="62" rx="4" fill="#111111" stroke="#262626"/>
    <text x="14" y="22" fill="#737373" font-size="10">DAYS WATCHED</text>
    <text x="14" y="48" fill="#22c55e" font-size="22" font-weight="700">${esc(days)}</text>

    <rect x="174" width="158" height="62" rx="4" fill="#111111" stroke="#262626"/>
    <text x="188" y="22" fill="#737373" font-size="10">EPISODES</text>
    <text x="188" y="48" fill="#ffffff" font-size="22" font-weight="700">${esc(eps)}</text>

    <rect x="348" width="158" height="62" rx="4" fill="#111111" stroke="#262626"/>
    <text x="362" y="22" fill="#737373" font-size="10">MEAN SCORE</text>
    <text x="362" y="48" fill="#ffffff" font-size="22" font-weight="700">${esc(mean)}</text>

    <rect x="522" width="158" height="62" rx="4" fill="#111111" stroke="#262626"/>
    <text x="536" y="22" fill="#737373" font-size="10">TOTAL ENTRIES</text>
    <text x="536" y="48" fill="#22c55e" font-size="22" font-weight="700">${esc(total)}</text>
  </g>

  <!-- Distribution Bar -->
  <text x="30" y="144" fill="#a3a3a3" font-size="11">STATUS DISTRIBUTION</text>
  <clipPath id="barClip">
    <rect x="30" y="154" width="${barWidth}" height="12" rx="3"/>
  </clipPath>
  <g clip-path="url(#barClip)">
    <rect x="30" y="154" width="${wWatching}" height="12" fill="#22c55e"/>
    <rect x="${30 + wWatching}" y="154" width="${wCompleted}" height="12" fill="#ffffff"/>
    <rect x="${30 + wWatching + wCompleted}" y="154" width="${wOnHold}" height="12" fill="#737373"/>
    <rect x="${30 + wWatching + wCompleted + wOnHold}" y="154" width="${wDropped}" height="12" fill="#404040"/>
    <rect x="${30 + wWatching + wCompleted + wOnHold + wDropped}" y="154" width="${wPtw}" height="12" fill="#262626"/>
  </g>

  <!-- Bar Legend -->
  <g transform="translate(30, 186)" font-size="11" fill="#a3a3a3">
    <rect y="-8" width="8" height="8" rx="1" fill="#22c55e"/>
    <text x="14" y="0">Watching: <tspan fill="#ffffff">${watching}</tspan></text>

    <rect x="130" y="-8" width="8" height="8" rx="1" fill="#ffffff"/>
    <text x="144" y="0">Completed: <tspan fill="#ffffff">${completed}</tspan></text>

    <rect x="276" y="-8" width="8" height="8" rx="1" fill="#737373"/>
    <text x="290" y="0">On-Hold: <tspan fill="#ffffff">${onHold}</tspan></text>

    <rect x="406" y="-8" width="8" height="8" rx="1" fill="#404040"/>
    <text x="420" y="0">Dropped: <tspan fill="#ffffff">${dropped}</tspan></text>

    <rect x="536" y="-8" width="8" height="8" rx="1" fill="#262626" stroke="#525252"/>
    <text x="550" y="0">Plan to Watch: <tspan fill="#ffffff">${ptw}</tspan></text>
  </g>

  <line x1="30" y1="208" x2="710" y2="208" stroke="#1f1f1f"/>

  <!-- Favorites -->
  <text x="30" y="232" fill="#a3a3a3" font-size="11">$ head -n 4 ./mal_favorites.log</text>
  ${favLines}
</svg>`;

  fs.mkdirSync(path.dirname("assets/mal-stats.svg"), { recursive: true });
  fs.writeFileSync("assets/mal-stats.svg", svg, "utf8");
  console.log("Generated assets/mal-stats.svg");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
