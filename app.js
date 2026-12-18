const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  blocked: "Blocked",
  client_review: "Client review",
  done: "Done",
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function dayDiff(due, today) {
  const a = new Date(today + "T00:00:00");
  const b = new Date(due + "T00:00:00");
  return Math.round((b - a) / 86400000);
}

function dueLabel(item, today) {
  if (item.status === "done") return "Done";
  const d = dayDiff(item.due, today);
  if (d < 0) return `${Math.abs(d)}d late`;
  if (d === 0) return "Due today";
  if (d === 1) return "Due tomorrow";
  return `In ${d}d`;
}

function urgency(item, today) {
  if (item.status === "done") return 99;
  const d = dayDiff(item.due, today);
  if (d < 0 && item.status === "blocked") return 0;
  if (d < 0) return 1;
  if (item.status === "blocked") return 2;
  if (d <= 1) return 3;
  if (item.status === "client_review") return 4;
  return 5;
}

function renderRow(item, today) {
  const d = dayDiff(item.due, today);
  const overdue = item.status !== "done" && d < 0;
  const done = item.status === "done";
  return `<tr class="${done ? "is-done" : ""} ${overdue ? "is-late-row" : ""}">
    <td class="id">${escapeHtml(item.id)}</td>
    <td class="title">${escapeHtml(item.title)}<span class="sub">${escapeHtml(item.brand)} · ${escapeHtml(item.type)}</span></td>
    <td>${escapeHtml(item.client)}</td>
    <td><span class="status ${escapeHtml(item.status)}">${escapeHtml(STATUS_LABELS[item.status] || item.status)}</span></td>
    <td><span class="priority ${escapeHtml(item.priority)}">${escapeHtml(item.priority)}</span></td>
    <td class="owners">${item.owners.map(escapeHtml).join(" · ")}</td>
    <td class="due ${overdue ? "is-overdue" : ""}"><strong>${dueLabel(item, today)}</strong><span class="sub">${escapeHtml(item.due)}</span></td>
  </tr>`;
}

async function main() {
  const res = await fetch("data/work-items.json");
  const { today, items } = await res.json();
  const open = items.filter((i) => i.status !== "done");
  const late = open.filter((i) => dayDiff(i.due, today) < 0);
  const stuck = open.filter((i) => i.status === "blocked" || i.status === "client_review");
  const soon = open.filter((i) => dayDiff(i.due, today) >= 0 && dayDiff(i.due, today) <= 1);
  const clients = [...new Set(items.map((i) => i.client))];

  document.getElementById("subtitle").textContent =
    `${open.length} open across ${clients.length} clients · ${today}`;

  const summary = document.createElement("section");
  summary.className = "summary";
  summary.innerHTML = `
    <article class="card danger"><strong>${late.length}</strong><span>Already late</span><small>Oldest first below</small></article>
    <article class="card warn"><strong>${stuck.length}</strong><span>Stuck</span><small>Blocked or with client</small></article>
    <article class="card"><strong>${soon.length}</strong><span>Due today / tomorrow</span><small>Needs a plan now</small></article>`;
  document.getElementById("subtitle").after(summary);
    const byClient = clients.map((c) => {
    const mine = open.filter((i) => i.client === c);
    return { name: c, open: mine.length, late: mine.filter((i) => dayDiff(i.due, today) < 0).length };
  }).sort((a, b) => b.late - a.late || b.open - a.open);

  const ownerNames = [...new Set(open.flatMap((i) => i.owners))];
  const byOwner = ownerNames.map((o) => {
    const mine = open.filter((i) => i.owners.includes(o));
    return { name: o, open: mine.length, late: mine.filter((i) => dayDiff(i.due, today) < 0).length };
  }).sort((a, b) => b.late - a.late || b.open - a.open).slice(0, 5);

  const load = document.createElement("section");
  load.className = "load";
  load.innerHTML = `
    <div><h3>Client load</h3>${byClient.map((c) => `<p><span>${escapeHtml(c.name)}</span><strong>${c.open} open${c.late ? ` · ${c.late} late` : ""}</strong></p>`).join("")}</div>
    <div><h3>Busiest people</h3>${byOwner.map((o) => `<p><span>${escapeHtml(o.name)}</span><strong>${o.open} open${o.late ? ` · ${o.late} late` : ""}</strong></p>`).join("")}</div>`;
  summary.after(load);

  document.getElementById("client-links").innerHTML = clients
    .map((c) => `<a class="nav-link" href="#">${escapeHtml(c)}</a>`)
    .join("");

  const sorted = [...items].sort((a, b) =>
    urgency(a, today) - urgency(b, today) || a.due.localeCompare(b.due)
  );
  document.getElementById("rows").innerHTML =
    sorted.map((item) => renderRow(item, today)).join("");
}

main();