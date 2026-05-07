const API_KEY = "dd1b1720";
const API_URL = "https://www.omdbapi.com/";
const STORAGE_KEY = "lastSearchedMovie";

const searchForm = document.querySelector("#search-form");
const movieInput = document.querySelector("#movie-input");
const message = document.querySelector("#message");
const movieCard = document.querySelector("#movie-card");

const movieFields = {
  poster: document.querySelector("#movie-poster"),
  title: document.querySelector("#movie-title"),
  year: document.querySelector("#movie-year"),
  rating: document.querySelector("#movie-rating"),
  genre: document.querySelector("#movie-genre"),
  director: document.querySelector("#movie-director"),
  actors: document.querySelector("#movie-actors"),
  plot: document.querySelector("#movie-plot"),
};

document.addEventListener("DOMContentLoaded", restoreLastMovie);
searchForm.addEventListener("submit", handleSearch);

async function handleSearch(event) {
  event.preventDefault();

  const title = movieInput.value.trim();

  if (!title) {
    showMessage("Please enter a movie title.", "error");
    return;
  }

  setLoading(true);
  clearMessage();

  try {
    const movie = await fetchMovie(title);
    renderMovie(movie);
    saveLastMovie(movie);
  } catch (error) {
    movieCard.classList.add("hidden");
    showMessage(error.message, "error");
  } finally {
    setLoading(false);
  }
}

async function fetchMovie(title) {
  const params = new URLSearchParams({
    apikey: API_KEY,
    t: title,
    plot: "full",
  });

  const response = await fetch(`${API_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error("The movie request failed. Please try again later.");
  }

  const data = await response.json();

  // OMDB returns a successful HTTP response even when a movie is not found.
  if (data.Response === "False") {
    throw new Error(data.Error || "Movie not found. Try another title.");
  }

  return data;
}

function renderMovie(movie) {
  const posterUrl = movie.Poster && movie.Poster !== "N/A" ? movie.Poster : "";

  movieFields.poster.src = posterUrl || createPosterFallback(movie.Title);
  movieFields.poster.alt = posterUrl ? `${movie.Title} poster` : `Poster unavailable for ${movie.Title}`;
  movieFields.title.textContent = movie.Title;
  movieFields.year.textContent = movie.Year;
  movieFields.rating.textContent = `IMDb ${formatValue(movie.imdbRating)}`;
  movieFields.genre.textContent = formatValue(movie.Genre);
  movieFields.director.textContent = formatValue(movie.Director);
  movieFields.actors.textContent = formatValue(movie.Actors);
  movieFields.plot.textContent = formatValue(movie.Plot);

  movieCard.classList.remove("hidden");
  clearMessage();
}

function saveLastMovie(movie) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movie));
}

function restoreLastMovie() {
  const savedMovie = localStorage.getItem(STORAGE_KEY);

  if (!savedMovie) {
    showMessage("Search for a movie to get started.");
    return;
  }

  try {
    const movie = JSON.parse(savedMovie);
    movieInput.value = movie.Title || "";
    renderMovie(movie);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    showMessage("Search for a movie to get started.");
  }
}

function formatValue(value) {
  return value && value !== "N/A" ? value : "Not available";
}

function setLoading(isLoading) {
  const button = searchForm.querySelector("button");
  button.disabled = isLoading;
  button.textContent = isLoading ? "Searching..." : "Search";
}

function showMessage(text, type = "info") {
  message.textContent = text;
  message.className = `status-message ${type === "error" ? "error" : ""}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "status-message";
}

function createPosterFallback(title) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="960" viewBox="0 0 640 960">
      <rect width="640" height="960" fill="#273044"/>
      <text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="48" font-weight="700">No Poster</text>
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#b8c1d6" font-family="Arial, sans-serif" font-size="28">${escapeSvgText(title)}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function escapeSvgText(text) {
  return text.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}
