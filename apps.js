document.getElementById("year").textContent = new Date().getFullYear();

const grid = document.getElementById("app-grid");
const statusEl = document.getElementById("status");
const searchEl = document.getElementById("search");
const countEl = document.getElementById("app-count");
let apps = [];

function formatSize(bytes) {
  if (!bytes) return "Size not listed";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[unit]}`;
}

function escapeHtml(text) {
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function render(list) {
  countEl.textContent = String(apps.length);
  if (!list.length) {
    grid.innerHTML = "";
    statusEl.textContent = apps.length
      ? "No apps match your search."
      : "No apps uploaded yet. Developer Hayat_cyber will publish the first app soon.";
    return;
  }

  statusEl.textContent = `${list.length} app download${list.length === 1 ? "" : "s"} available.`;
  grid.innerHTML = list.map((app) => `
    <article class="card app-card">
      <div class="app-icon">${escapeHtml(app.name.trim().charAt(0).toUpperCase() || "A")}</div>
      <h3>${escapeHtml(app.name)}</h3>
      <p class="app-meta">Version ${escapeHtml(app.version)} • ${escapeHtml(app.date)} • ${escapeHtml(app.size)}</p>
      <p>${escapeHtml(app.notes || "Official app by Hayat_cyber.")}</p>
      <p class="app-file">${escapeHtml(app.fileName)}</p>
      <a class="btn primary download-btn" href="${app.downloadUrl}" target="_blank" rel="noreferrer">⬇ Download App</a>
    </article>
  `).join("");
}

async function loadApps() {
  try {
    const response = await fetch("https://api.github.com/repos/hayatwazir872-crypto/cyber-portfolio/releases?per_page=50", {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error("GitHub releases could not be loaded.");
    const releases = await response.json();

    apps = releases.flatMap((release) => {
      const assets = (release.assets || []).filter((asset) =>
        /\.(apk|aab|zip|exe|msi|dmg|pkg)$/i.test(asset.name)
      );
      return assets.map((asset) => ({
        name: release.name || release.tag_name || asset.name,
        version: release.tag_name || "Latest",
        date: new Date(release.published_at || release.created_at).toLocaleDateString(),
        size: formatSize(asset.size),
        notes: (release.body || "").replace(/[#>*_`]/g, "").trim().slice(0, 180),
        fileName: asset.name,
        downloadUrl: asset.browser_download_url
      }));
    });

    render(apps);
  } catch (error) {
    statusEl.textContent = "Apps could not be loaded right now. Please refresh the page or check the WhatsApp channel for updates.";
  }
}

searchEl.addEventListener("input", () => {
  const query = searchEl.value.trim().toLowerCase();
  render(apps.filter((app) =>
    `${app.name} ${app.version} ${app.fileName}`.toLowerCase().includes(query)
  ));
});

loadApps();
