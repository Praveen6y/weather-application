const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();

app.use(cors());


// ================================
// CITY SEARCH ROUTE
// ================================

app.get("/weather/:city", async (req, res) => {

    try {

        const city = req.params.city;

        // Geocoding API
        const geoUrl =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse =
            await axios.get(geoUrl);

        if (
            !geoResponse.data.results ||
            geoResponse.data.results.length === 0
        ) {
            return res.status(404).json({
                message: "City not found"
            });
        }

        const location =
            geoResponse.data.results[0];

        const lat = location.latitude;
        const lon = location.longitude;

        // Weather API
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,uv_index,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`;

        const weatherResponse =
            await axios.get(weatherUrl);

        res.json({
            location,
            weather: weatherResponse.data
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });

    }

});


// ================================
// COORDINATES ROUTE
// ================================

app.get("/weather-by-coords", async (req, res) => {

    try {

        const lat = req.query.lat;
        const lon = req.query.lon;

        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,uv_index,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`;

        const weatherResponse =
            await axios.get(weatherUrl);

        res.json(weatherResponse.data);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Error fetching weather"
        });

    }

});


// ================================
// SERVER
// ================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});