// =====================================
// LIVE WEATHER DASHBOARD
// InternCircle - Project 04
// =====================================

// API URLs
const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

// HTML Elements
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const status = document.getElementById("status");
const currentDetails = document.getElementById("currentDetails");
const forecast = document.getElementById("forecast");

// Weather code mapping
const weatherCodes = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Dense Drizzle",
    56: "Freezing Drizzle",
    57: "Dense Freezing Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    66: "Freezing Rain",
    67: "Heavy Freezing Rain",
    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    77: "Snow Grains",
    80: "Rain Showers",
    81: "Moderate Rain Showers",
    82: "Violent Rain Showers",
    85: "Snow Showers",
    86: "Heavy Snow Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Heavy Thunderstorm with Hail"
};


// =====================================
// STEP 1: FIND CITY
// =====================================

async function findCity(name) {

    const url =
        `${GEOCODING_API}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("The search service is not responding.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please check the city name.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country || "Unknown Country",
        latitude: city.latitude,
        longitude: city.longitude
    };
}


// =====================================
// STEP 2: GET WEATHER
// =====================================

async function getWeather(latitude, longitude) {

    const url =
        `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
        `&forecast_days=5&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather information.");
    }

    return await response.json();
}


// =====================================
// STEP 3: DISPLAY CURRENT WEATHER
// =====================================

function displayCurrentWeather(city, weather) {

    const current = weather.current;

    const condition =
        weatherCodes[current.weather_code] || "Unknown";

    currentDetails.replaceChildren();

    const title = document.createElement("h3");
    title.textContent = `${city.name}, ${city.country}`;

    const temperature = document.createElement("p");
    temperature.className = "temperature";
    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    const description = document.createElement("p");
    description.className = "weather-info";
    description.textContent = condition;

    const details = document.createElement("div");
    details.className = "weather-info";

    const feelsLike = document.createElement("p");
    feelsLike.textContent =
        `Feels Like: ${current.apparent_temperature}°C`;

    const humidity = document.createElement("p");
    humidity.textContent =
        `Humidity: ${current.relative_humidity_2m}%`;

    const wind = document.createElement("p");
    wind.textContent =
        `Wind Speed: ${current.wind_speed_10m} km/h`;

    const precipitation = document.createElement("p");
    precipitation.textContent =
        `Precipitation: ${current.precipitation} mm`;

    details.append(
        feelsLike,
        humidity,
        wind,
        precipitation
    );

    currentDetails.append(
        title,
        temperature,
        description,
        details
    );
}


// =====================================
// STEP 4: DISPLAY FIVE-DAY FORECAST
// =====================================

function displayForecast(weather) {

    forecast.replaceChildren();

    const daily = weather.daily;

    for (let i = 0; i < daily.time.length; i++) {

        const card = document.createElement("div");
        card.className = "forecast-card";

        const date = new Date(
            daily.time[i] + "T12:00:00"
        );

        const day = date.toLocaleDateString("en-US", {
            weekday: "short",
            day: "numeric",
            month: "short"
        });

        const heading = document.createElement("h3");
        heading.textContent = day;

        const condition = document.createElement("p");
        condition.textContent =
            weatherCodes[daily.weather_code[i]] || "Unknown";

        const maxTemp = document.createElement("p");
        maxTemp.textContent =
            `Max: ${daily.temperature_2m_max[i]}°C`;

        const minTemp = document.createElement("p");
        minTemp.textContent =
            `Min: ${daily.temperature_2m_min[i]}°C`;

        const rain = document.createElement("p");
        rain.textContent =
            `Rain: ${daily.precipitation_probability_max[i] ?? "N/A"}%`;

        card.append(
            heading,
            condition,
            maxTemp,
            minTemp,
            rain
        );

        forecast.appendChild(card);
    }
}


// =====================================
// STEP 5: HANDLE SEARCH FORM
// =====================================

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = cityInput.value.trim();

    if (!name) {
        status.textContent = "Please enter a city name.";
        cityInput.focus();
        return;
    }

    if (searchBtn.disabled) return;

    searchBtn.disabled = true;
    status.textContent = "Loading weather information...";

    try {

        // Find the city
        const city = await findCity(name);

        // Fetch weather
        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        // Display results
        displayCurrentWeather(city, weather);
        displayForecast(weather);

        // Remember last searched city
        localStorage.setItem("lastCity", city.name);

        status.textContent =
            `Weather successfully loaded for ${city.name}!`;

    } catch (error) {

        status.textContent = error.message;

        currentDetails.replaceChildren();
        forecast.replaceChildren();

    } finally {

        searchBtn.disabled = false;

    }
});


// =====================================
// STEP 6: RESTORE LAST SEARCHED CITY
// =====================================

const savedCity = localStorage.getItem("lastCity");

if (savedCity) {
    cityInput.value = savedCity;
    form.requestSubmit();
}