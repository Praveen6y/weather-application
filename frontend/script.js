const cityInput = document.getElementById('city-input');
const locationBtn = document.getElementById('location-btn');
const weatherInfo = document.getElementById('weather-info');
const errorMessage = document.getElementById('error-message');

const tempVal = document.getElementById('temp-val');
const conditionVal = document.getElementById('condition-val');
const locationVal = document.getElementById('location-val');
const humidityVal = document.getElementById('humidity-val');
const windVal = document.getElementById('wind-val');
const uvVal = document.getElementById('uv-val');
const sunriseVal = document.getElementById('sunrise-val');
const sunsetVal = document.getElementById('sunset-val');

const tabsContainer = document.getElementById('tabs-container');
const btnCurrent = document.getElementById('btn-current');
const btnForecast = document.getElementById('btn-forecast');
const tabCurrent = document.getElementById('tab-current');
const tabForecast = document.getElementById('tab-forecast');

const forecastContainer = document.getElementById('forecast-container');
const forecastBody = document.getElementById('forecast-body');

const weatherIconImg = document.getElementById('weather-icon');
const defaultIcon = document.getElementById('default-icon');

let typingTimer;
const doneTypingInterval = 1000;

// Tab Switching Logic
btnCurrent.addEventListener('click', () => {
    btnCurrent.classList.add('active');
    btnForecast.classList.remove('active');
    tabCurrent.classList.add('active');
    tabForecast.classList.remove('active');
});

btnForecast.addEventListener('click', () => {
    btnForecast.classList.add('active');
    btnCurrent.classList.remove('active');
    tabForecast.classList.add('active');
    tabCurrent.classList.remove('active');
});

cityInput.addEventListener('keyup', () => {
    clearTimeout(typingTimer);
    if (cityInput.value.trim().length > 0) {
        typingTimer = setTimeout(() => fetchWeatherByCity(cityInput.value.trim()), doneTypingInterval);
    }
});

cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && cityInput.value.trim() !== '') {
        clearTimeout(typingTimer);
        fetchWeatherByCity(cityInput.value.trim());
    }
});

locationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        // Show loading state or clear input
        cityInput.value = 'Locating...';
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                fetchWeatherByCoords(lat, lon);
            },
            (error) => {
                console.error("Geolocation error:", error);
                showError("Unable to retrieve your location.");
                cityInput.value = '';
            }
        );
    } else {
        showError("Geolocation is not supported by your browser.");
    }
});

async function fetchWeatherByCity(city) {

    if (!city) return;

    weatherInfo.classList.add('fade-out');
    errorMessage.style.display = 'none';

    try {

        const response = await fetch(
            `https://weather-backend-k3pd.onrender.com/weather/${city}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        const location = data.location;
        const weatherData = data.weather;

        const locName =
            `${location.name}, ${location.country}`;

        updateUI(weatherData, locName);

    } catch (error) {

        console.error(error);

        showError("City not found. Please try again.");

    }
}



async function fetchWeatherByCoords(lat, lon) {

    weatherInfo.classList.add('fade-out');
    errorMessage.style.display = 'none';

    try {

        const response = await fetch(
            `https://weather-backend-k3pd.onrender.com/weather-by-coords?lat=${lat}&lon=${lon}`
        );

        const weatherData = await response.json();

        if (!response.ok) {
            throw new Error(weatherData.message || "Failed to fetch weather by coordinates");
        }

        updateUI(weatherData, "Your Location");

    } catch (error) {

        console.error(error);

        showError("Error retrieving weather data.");

    }
}

// async function getWeatherData(lat, lon, locName) {
//     const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`;

//     const weatherResponse = await fetch(weatherUrl);
//     const weatherData = await weatherResponse.json();

//     // Update DOM
//     setTimeout(() => {
//         updateUI(weatherData, locName);
//     }, 400);
// }

function showError(message) {
    setTimeout(() => {
        errorMessage.querySelector('p').textContent = message;
        errorMessage.style.display = 'block';
        weatherInfo.classList.remove('fade-out');
    }, 400);
}

function updateUI(weatherData, locName) {

    const current = weatherData.current;

    const weatherInfoData =
        getWeatherInfoByCode(
            current.weather_code,
            current.is_day
        );

    tempVal.textContent =
        Math.round(current.temperature_2m);

    conditionVal.textContent =
        weatherInfoData.description;

    locationVal.textContent =
        locName;

    humidityVal.textContent =
        `${current.relative_humidity_2m}%`;

    windVal.textContent =
        `${current.wind_speed_10m} km/h`;

    uvVal.textContent =
        current.uv_index;

    if (weatherData.daily && weatherData.daily.sunrise && weatherData.daily.sunset) {
        const sunriseDate = new Date(weatherData.daily.sunrise[0]);
        const sunsetDate = new Date(weatherData.daily.sunset[0]);
        sunriseVal.textContent = sunriseDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        sunsetVal.textContent = sunsetDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
        sunriseVal.textContent = '--:--';
        sunsetVal.textContent = '--:--';
    }

    updateWeatherIcon(
        weatherInfoData.icon,
        weatherInfoData.color
    );

    updateBackground(current.weather_code);

    // Update 7-Day Forecast
    forecastBody.innerHTML = '';
    if (weatherData.daily) {
        const daily = weatherData.daily;
        for (let i = 0; i < daily.time.length; i++) {
            if (i >= 7) break;

            const dateStr = daily.time[i];
            // Handle date timezone consistency
            const [year, month, day] = dateStr.split('-');
            const dateObj = new Date(year, month - 1, day);
            const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(dateObj);

            const maxTemp = Math.round(daily.temperature_2m_max[i]);
            const minTemp = Math.round(daily.temperature_2m_min[i]);
            const code = daily.weather_code[i];

            const dayInfo = getWeatherInfoByCode(code, 1); // Assume daytime for daily forecast icon

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="forecast-date">${i === 0 ? 'Today' : dayName}</td>
                <td class="forecast-icon-cell"><i class="ph ${dayInfo.icon}" style="color: ${dayInfo.color}"></i></td>
                <td class="forecast-desc">${dayInfo.description}</td>
                <td class="forecast-temp">${maxTemp}° / <span style="color: var(--text-color-muted); font-weight: normal;">${minTemp}°</span></td>
            `;
            forecastBody.appendChild(tr);
        }

        // Show tabs navigation
        tabsContainer.style.display = 'flex';
    }

    weatherInfo.classList.remove('fade-out');
}

function updateWeatherIcon(iconClass, color) {
    // If using an image
    // weatherIconImg.src = url;
    // weatherIconImg.style.display = 'block';
    // defaultIcon.style.display = 'none';

    // Using Phosphor icons
    defaultIcon.className = `ph ${iconClass} default-icon`;
    // Optional: add color to icon based on weather
    // defaultIcon.style.color = color; 
}

function updateBackground(code) {
    const body = document.body;
    // Basic dynamic background based on weather code
    if (code === 0) {
        // Clear
        body.style.background = 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
    } else if (code >= 1 && code <= 3) {
        // Cloudy
        body.style.background = 'linear-gradient(135deg, #8ba8b5 0%, #a2b6c1 100%)';
    } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        // Rain
        body.style.background = 'linear-gradient(135deg, #4a5d6a 0%, #2f3e46 100%)';
    } else if (code >= 71 && code <= 86) {
        // Snow
        body.style.background = 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)';
    } else if (code >= 95) {
        // Thunderstorm
        body.style.background = 'linear-gradient(135deg, #141e30 0%, #243b55 100%)';
    }
    body.style.backgroundSize = '400% 400%';
}

// WMO Weather interpretation codes (https://open-meteo.com/en/docs)
function getWeatherInfoByCode(code, isDay) {
    const info = { description: 'Unknown', icon: 'ph-cloud', color: '#fff' };

    switch (code) {
        case 0:
            info.description = 'Clear sky';
            info.icon = isDay === 0 ? 'ph-moon' : 'ph-sun';
            info.color = '#FFD700';
            break;
        case 1:
        case 2:
        case 3:
            info.description = 'Mainly clear, partly cloudy, and overcast';
            info.icon = 'ph-cloud-sun';
            break;
        case 45:
        case 48:
            info.description = 'Fog and depositing rime fog';
            info.icon = 'ph-cloud-fog';
            break;
        case 51:
        case 53:
        case 55:
            info.description = 'Drizzle: Light, moderate, and dense intensity';
            info.icon = 'ph-cloud-rain';
            break;
        case 56:
        case 57:
            info.description = 'Freezing Drizzle: Light and dense intensity';
            info.icon = 'ph-cloud-snow';
            break;
        case 61:
        case 63:
        case 65:
            info.description = 'Rain: Slight, moderate and heavy intensity';
            info.icon = 'ph-cloud-rain';
            break;
        case 66:
        case 67:
            info.description = 'Freezing Rain: Light and heavy intensity';
            info.icon = 'ph-cloud-snow';
            break;
        case 71:
        case 73:
        case 75:
            info.description = 'Snow fall: Slight, moderate, and heavy intensity';
            info.icon = 'ph-snowflake';
            break;
        case 77:
            info.description = 'Snow grains';
            info.icon = 'ph-snowflake';
            break;
        case 80:
        case 81:
        case 82:
            info.description = 'Rain showers: Slight, moderate, and violent';
            info.icon = 'ph-cloud-rain';
            break;
        case 85:
        case 86:
            info.description = 'Snow showers slight and heavy';
            info.icon = 'ph-cloud-snow';
            break;
        case 95:
            info.description = 'Thunderstorm: Slight or moderate';
            info.icon = 'ph-cloud-lightning';
            break;
        case 96:
        case 99:
            info.description = 'Thunderstorm with slight and heavy hail';
            info.icon = 'ph-cloud-lightning';
            break;
        default:
            info.description = 'Unknown';
            info.icon = 'ph-cloud';
    }
    return info;
}
