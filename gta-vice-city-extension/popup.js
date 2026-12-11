/**
 * popup.js — Interactive logic for GTA: Vice City Extension Popup
 * (Monochrome Liquid Glass Standard)
 */

const CHEATS_DATA = [
  { code: "ASPIRINE", effect: "Full Health (100%)", cat: "player" },
  { code: "PRECIOUSPROTECTION", effect: "Full Body Armor (100%)", cat: "player" },
  { code: "NUTTERTOOLS", effect: "Heavy Weapon Set (Minigun, RPG, M4)", cat: "weapons" },
  { code: "PROFESSIONALTOOLS", effect: "Professional Weapon Set (Sniper, Shotgun, MP5)", cat: "weapons" },
  { code: "THUGSTOOLS", effect: "Thug Weapon Set (Bat, Pistol, Molotov)", cat: "weapons" },
  { code: "PANZER", effect: "Spawn Rhino Military Tank", cat: "vehicles" },
  { code: "GETTHEREFAST", effect: "Spawn Sabre Turbo Muscle Car", cat: "vehicles" },
  { code: "GETTHEREQUICKLY", effect: "Spawn Bloodring Banger Stock Car", cat: "vehicles" },
  { code: "GETTHEREVERYFASTINDEED", effect: "Spawn Hotring Racer", cat: "vehicles" },
  { code: "THELASTRIDE", effect: "Spawn Romero's Hearse", cat: "vehicles" },
  { code: "RUBBISHCAR", effect: "Spawn Trashmaster Garbage Truck", cat: "vehicles" },
  { code: "BETTERTHANWALKING", effect: "Spawn Caddy Golf Cart", cat: "vehicles" },
  { code: "COMEFLYWITHME", effect: "Flying Cars (Float on takeoff)", cat: "vehicles" },
  { code: "SEAWAYS", effect: "Cars Drive on Water", cat: "vehicles" },
  { code: "GRIPISEVERYTHING", effect: "Perfect Vehicle Handling & Grip", cat: "vehicles" },
  { code: "BIGBANG", effect: "Blow Up All Nearby Vehicles", cat: "vehicles" },
  { code: "LEAVEMEALONE", effect: "Clear Wanted Level to 0 Stars", cat: "player" },
  { code: "YOUWONTTAKEMEALIVE", effect: "Increase Wanted Level (+2 Stars)", cat: "player" },
  { code: "ICANTTAKEITANYMORE", effect: "Commit Suicide", cat: "player" },
  { code: "ONSPEED", effect: "Fast Motion (2x Gameplay Speed)", cat: "world" },
  { code: "BOOOOOORING", effect: "Slow Motion (Matrix Mode)", cat: "world" },
  { code: "APLEASANTDAY", effect: "Sunny & Clear Skies", cat: "world" },
  { code: "ABITDRIEG", effect: "Overcast & Cloudy Skies", cat: "world" },
  { code: "CATSANDDOGS", effect: "Thunderstorm & Heavy Rain", cat: "world" },
  { code: "CANTSEEATHING", effect: "Dense Foggy Weather", cat: "world" },
  { code: "FIGHTFIGHTFIGHT", effect: "Pedestrians Riot & Attack Each Other", cat: "world" },
  { code: "NOBODYLIKESME", effect: "Pedestrians Become Hostile to Tommy", cat: "world" },
  { code: "OURGODGIVENRIGHTTOBEARARMS", effect: "Pedestrians Carry Firearms", cat: "world" },
  { code: "CHICKSWITHGUNS", effect: "Female Pedestrians Carry Guns", cat: "world" }
];

document.addEventListener("DOMContentLoaded", () => {
  // ── Tab Switching ──────────────────────────────────────
  const navPills = document.querySelectorAll(".nav-pill");
  const tabContents = document.querySelectorAll(".tab-content");

  navPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      navPills.forEach((p) => p.classList.remove("active"));
      tabContents.forEach((c) => c.classList.remove("active"));

      pill.classList.add("active");
      const targetId = `tab-${pill.dataset.tab}`;
      const targetContent = document.getElementById(targetId);
      if (targetContent) targetContent.classList.add("active");
    });
  });

  // ── Window Launcher Helper (Fixed Direct Execution) ───
  function launchAppWindow(targetUrl) {
    const width = 1280;
    const height = 760;
    const left = Math.max(0, Math.round((screen.availWidth - width) / 2));
    const top = Math.max(0, Math.round((screen.availHeight - height) / 2));

    if (typeof chrome !== "undefined" && chrome.windows && chrome.windows.create) {
      chrome.windows.create(
        {
          url: targetUrl,
          type: "popup",
          width: width,
          height: height,
          left: left,
          top: top,
          focused: true
        },
        (win) => {
          if (chrome.runtime.lastError || !win) {
            window.open(
              targetUrl,
              "GTAViceCityApp",
              `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes`
            );
          }
        }
      );
    } else {
      window.open(
        targetUrl,
        "GTAViceCityApp",
        `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes`
      );
    }
  }

  function launchTab(targetUrl) {
    if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url: targetUrl });
    } else {
      window.open(targetUrl, "_blank");
    }
  }

  // ── Button Handlers ────────────────────────────────────
  const btnFullscreen = document.getElementById("btn-play-fullscreen");
  const btnWindow = document.getElementById("btn-play-window");
  const btnController = document.getElementById("btn-play-controller");

  btnFullscreen?.addEventListener("click", () => {
    launchTab("https://schoolbros.uk/games/gta-vc/play/?fullscreen=1");
  });

  btnWindow?.addEventListener("click", () => {
    launchAppWindow("https://schoolbros.uk/games/gta-vc/play/?fullscreen=1");
  });

  btnController?.addEventListener("click", () => {
    launchTab("https://schoolbros.uk/games/gta-vc/");
  });

  // ── Render Cheats ─────────────────────────────────────
  const cheatsContainer = document.getElementById("cheats-list");
  const cheatSearch = document.getElementById("cheat-search");
  const filterPills = document.querySelectorAll(".filter-pill");

  let activeCategory = "all";
  let searchKeyword = "";

  function renderCheats() {
    if (!cheatsContainer) return;

    const filtered = CHEATS_DATA.filter((item) => {
      const matchCat = activeCategory === "all" || item.cat === activeCategory;
      const matchSearch =
        item.code.toLowerCase().includes(searchKeyword) ||
        item.effect.toLowerCase().includes(searchKeyword);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      cheatsContainer.innerHTML = `
        <div style="text-align:center;padding:2.5rem 1rem;color:var(--text-label);font-family:var(--font-mono);font-size:11px;">
          No cheat codes matching "${searchKeyword}"
        </div>
      `;
      return;
    }

    cheatsContainer.innerHTML = filtered
      .map(
        (c) => `
      <div class="glass-panel cheat-card">
        <div class="cheat-info">
          <span class="cheat-code-text">${c.code}</span>
          <span class="cheat-desc-text">${c.effect}</span>
        </div>
        <button type="button" class="btn-copy-pill" data-code="${c.code}" title="Copy to clipboard">
          Copy
        </button>
      </div>
    `
      )
      .join("");

    // Attach copy handlers
    cheatsContainer.querySelectorAll(".btn-copy-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.dataset.code;
        navigator.clipboard.writeText(code).then(() => {
          btn.textContent = "Copied";
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = "Copy";
            btn.classList.remove("copied");
          }, 1200);
        });
      });
    });
  }

  cheatSearch?.addEventListener("input", (e) => {
    searchKeyword = e.target.value.trim().toLowerCase();
    renderCheats();
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeCategory = pill.dataset.cat;
      renderCheats();
    });
  });

  // Initial render
  renderCheats();
});
