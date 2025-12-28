Weather & Location App
Overview

This project is a simple full-stack web application that demonstrates server-side API integration using Node.js and Express.

The application retrieves:

real-time weather data (OpenWeather API),

top news headlines by country (NewsAPI),

currency conversion based on the detected country (ExchangeRate API).

All third-party API requests are performed only on the server side, as required by the assignment.

Features
1. Weather (Core Requirement)

Weather data is fetched from OpenWeather API on the server and returned as a clean JSON response.

Returned fields:

temperature (°C)

feels-like temperature

weather description

geographic coordinates (lat, lon)

wind speed

country code

rain volume for the last 3 hours (if available)

2. News (Additional API)

Top 5 news headlines are fetched from NewsAPI using the country code obtained from the weather data.

Returned fields:

title

source name

publication date

article URL

3. Currency Conversion (Additional API)

Currency conversion is done using ExchangeRate API.
The app automatically detects the local currency based on the country code and allows conversion to another currency.

Tech Stack

Node.js (ES Modules)

Express

dotenv

OpenWeather API

NewsAPI

ExchangeRate API

Vanilla HTML / CSS / JavaScript (frontend)

Project Structure
assignment_zere/
│
├── server.js          # Express server, API routes
├── package.json
├── package-lock.json
├── .env               # API keys (not committed)
│
└── public/
    ├── index.html     # UI layout
    ├── app.js         # Frontend logic (fetch + DOM updates)
    └── styles.css     # Styling

Setup Instructions
1. Install dependencies
npm install

2. Create .env file

Create a .env file in the project root:

PORT=3000
OPENWEATHER_API_KEY=your_openweather_key
NEWS_API_KEY=your_newsapi_key
EXCHANGERATE_API_KEY=your_exchangerate_key

3. Run the project

Development mode (with auto-reload):

npm run dev


Production mode:

npm start


Server will run at:

http://localhost:3000

API Endpoints
GET /api/weather

Fetch weather data for a city.

Query parameters:

city=Astana


Example response:

{
  "temperature": -2,
  "feelsLike": -6,
  "description": "light snow",
  "coordinates": { "lat": 51.17, "lon": 71.43 },
  "windSpeed": 4.1,
  "countryCode": "KZ",
  "rainLast3h": 0
}

GET /api/news

Fetch top news for a country.

Query parameters:

country=KZ


Example response:

{
  "articles": [
    {
      "title": "Example news title",
      "source": "BBC News",
      "url": "https://example.com",
      "publishedAt": "2025-01-01T10:00:00Z"
    }
  ]
}

GET /api/currency

Convert currency based on detected country.

Query parameters:

countryCode=KZ
to=USD
amount=1


Example response:

{
  "from": "KZT",
  "to": "USD",
  "amount": 1,
  "rate": 0.0022,
  "converted": 0.0022
}

Key Design Decisions

Server-side only API calls
API keys are never exposed to the client.

Single source of truth
Country code is taken from the weather API and reused for news and currency.

Minimal frontend logic
Frontend only handles UI updates and fetch calls to own backend.

Graceful error handling
Errors are returned as JSON and shown to the user in the UI.

UI

Simple responsive layout

Weather data grid

News list with external links

Currency converter

Error messages displayed clearly

Screenshots

Include in submission:

Screenshot of the web interface after searching a city
or

Screenshot of API requests in Postman / Browser Network tab

Notes

If a city does not provide rain data, rain value defaults to 0

Only selected country codes are supported for currency conversion

All APIs comply with assignment requirements