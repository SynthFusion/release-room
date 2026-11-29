const grid = document.querySelector("#artistGrid");
const audio = document.querySelector("#audioPlayer");
const nowPlaying = document.querySelector("#nowPlaying");
const playerStatus = document.querySelector("#playerStatus");
let activeTrackButton = null;

document.querySelector("#year").textContent = new Date().getFullYear();

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderArtist(artist, index) {
  const card = makeElement("article", "artist-card");
  const top = makeElement("div", "artist-top");
  top.append(
    makeElement("span", "artist-number", `ARTIST / 0${index + 1}`),
    makeElement("span", "artist-symbol", artist.symbol || "✳")
  );

  const titleRow = makeElement("div", "artist-title-row");
  if (artist.cover) {
    const cover = makeElement("img", "artist-cover");
    cover.src = artist.cover;
    cover.alt = `${artist.name} Cover`;
    cover.loading = "lazy";
    titleRow.append(cover);
  }

  const titleInfo = makeElement("div");
  titleInfo.append(
    makeElement("h3", "artist-name", artist.name),
    makeElement("p", "artist-style", artist.style || "Independent artist")
  );
  titleRow.append(titleInfo);

  const list = makeElement("div", "track-list");
  if (!Array.isArray(artist.tracks) || artist.tracks.length === 0) {
    list.append(makeElement("p", "empty-state", "New sounds are on the way. Check back soon."));
  } else {
    artist.tracks.forEach((track, trackIndex) => {
      const row = makeElement("div", "track");
      const play = makeElement("button", "play-button", "▶");
      play.type = "button";
      play.setAttribute("aria-label", `Play ${track.title}`);
      play.addEventListener("click", () => playSelectedTrack(track, artist, play, row));

      const info = makeElement("div");
      info.append(
        makeElement("div", "track-title", track.title),
        makeElement("div", "track-meta", [track.year, track.release].filter(Boolean).join(" · ") || "RELEASE")
      );
      row.append(play, info, makeElement("span", "track-index", String(trackIndex + 1).padStart(2, "0")));
      list.append(row);
    });
  }

  card.append(top, titleRow, list);
  return card;
}

function playSelectedTrack(track, artist, button, row) {
  if (activeTrackButton) {
    activeTrackButton.textContent = "▶";
    activeTrackButton.closest(".track")?.classList.remove("is-playing");
  }

  if (audio.src && audio.src === new URL(track.file, document.baseURI).href && !audio.paused) {
    audio.pause();
    button.textContent = "▶";
    row.classList.remove("is-playing");
    playerStatus.textContent = "PAUSED";
    activeTrackButton = null;
    return;
  }

  audio.src = track.file;
  nowPlaying.textContent = `${track.title} — ${artist.name}`;
  playerStatus.textContent = "LOADING TRACK";
  button.textContent = "Ⅱ";
  row.classList.add("is-playing");
  activeTrackButton = button;

  audio.play().then(() => {
    playerStatus.textContent = "NOW PLAYING";
  }).catch(() => {
    playerStatus.textContent = "Press play in the player";
  });
}

audio.addEventListener("play", () => {
  if (activeTrackButton) activeTrackButton.textContent = "Ⅱ";
});
audio.addEventListener("pause", () => {
  if (activeTrackButton) activeTrackButton.textContent = "▶";
});
audio.addEventListener("ended", () => {
  if (activeTrackButton) {
    activeTrackButton.textContent = "▶";
    activeTrackButton.closest(".track")?.classList.remove("is-playing");
  }
  activeTrackButton = null;
  playerStatus.textContent = "TRACK FINISHED";
});

async function init() {
  try {
    const response = await fetch("./data/music.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.artists) || data.artists.length !== 4) {
      throw new Error("music.json must contain exactly four artists.");
    }
    grid.replaceChildren(...data.artists.map(renderArtist));
  } catch (error) {
    console.error("Could not load music data:", error);
    grid.replaceChildren(makeElement(
      "p",
      "error-message",
      "Die Künstlerdaten konnten nicht geladen werden. Bitte prüfe die Datei data/music.json."
    ));
  }
}

init();
