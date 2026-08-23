const API_URL = "./travel_recommendation_api.json";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");
const resultsPanel = document.getElementById("resultsPanel");
const resultsGrid = document.getElementById("resultsGrid");
const resultsTitle = document.getElementById("resultsTitle");
const emptyState = document.getElementById("emptyState");

function normalize(value) {
  return (value || "").trim().toLowerCase();
}

function createCard(place) {
  const card = document.createElement("article");
  card.className = "result-card";
  card.innerHTML = `
    <img src="${place.imageUrl}" alt="${place.name}">
    <div class="card-body">
      <h3>${place.name}</h3>
      <p>${place.description}</p>
    </div>
  `;
  return card;
}

function renderResults(title, places) {
  resultsTitle.textContent = title;
  resultsGrid.innerHTML = "";

  if (!places.length) {
    resultsPanel.classList.remove("hidden");
    emptyState.classList.remove("hidden");
    emptyState.textContent =
      "No matching destinations. Try beach, temple, or country.";
    return;
  }

  emptyState.classList.add("hidden");
  places.forEach((place) => resultsGrid.appendChild(createCard(place)));
  resultsPanel.classList.remove("hidden");
}

function matchKeyword(keyword, data) {
  const beaches = ["beach", "beaches"];
  const temples = ["temple", "temples"];
  const countries = ["country", "countries"];

  if (beaches.includes(keyword)) {
    return { title: "Beach recommendations", places: data.beaches };
  }

  if (temples.includes(keyword)) {
    return { title: "Temple recommendations", places: data.temples };
  }

  if (countries.includes(keyword)) {
    const countryPlaces = data.countries.slice(0, 2).map((country) => country.cities[0]);
    return { title: "Country recommendations", places: countryPlaces };
  }

  const countryMatch = data.countries.find(
    (country) => normalize(country.name) === keyword
  );
  if (countryMatch) {
    return {
      title: `${countryMatch.name} recommendations`,
      places: countryMatch.cities,
    };
  }

  const namedPlaces = [
    ...data.beaches,
    ...data.temples,
    ...data.countries.flatMap((country) => country.cities),
  ].filter((place) => normalize(place.name).includes(keyword));

  return {
    title: namedPlaces.length ? "Matching destinations" : "Search results",
    places: namedPlaces,
  };
}

async function searchRecommendations() {
  const keyword = normalize(searchInput.value);

  if (!keyword) {
    renderResults("Search results", []);
    emptyState.textContent = "Enter a keyword such as beach, temple, or country.";
    return;
  }

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Unable to load recommendations.");
    }

    const data = await response.json();
    const result = matchKeyword(keyword, data);
    renderResults(result.title, result.places);
  } catch (error) {
    renderResults("Search results", []);
    emptyState.textContent = error.message;
  }
}

function resetSearch() {
  searchInput.value = "";
  resultsGrid.innerHTML = "";
  resultsTitle.textContent = "Search results";
  resultsPanel.classList.add("hidden");
  emptyState.classList.add("hidden");
  searchInput.focus();
}

if (searchBtn && resetBtn && searchInput) {
  searchBtn.addEventListener("click", searchRecommendations);
  resetBtn.addEventListener("click", resetSearch);
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchRecommendations();
    }
  });
}

const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !message) {
      alert("Please complete every field before sending your message.");
      return;
    }

    alert(`Thank you, ${name}. Your message has been sent to VoyageLane.`);
    contactForm.reset();
  });
}
