
//Declare a variable to store the searched city
var city = "";
// variable declaration
var searchCity  = $("#search-city");
var searchButton = $("#search-button");
var clearButton  = $("#clear-history");
var currentCity  = $("#current-city");
var currentTemperature = $("#temperature");
var currentHumidty  = $("#humidity");
var currentWSpeed   = $("#wind-speed");
var currentUvindex  = $("#uv-index");
var sCity = [];

// searches the city to see if it exists in the entries from the storage
function find(c) {
    for (var i = 0; i < sCity.length; i++) {
        if (c.toUpperCase() === sCity[i]) {
            return -1;
        }
    }
    return 1;
}

//Set up the API key
var APIKey = "a0aca8a89948154a4182dcecc780b513";

// Show the weather content panel and hide the empty state
function showWeatherContent() {
    $("#weather-empty").addClass("hidden");
    $("#weather-content").removeClass("hidden").addClass("fade-in");
}

// Display the current and future weather to the user
function displayWeather(event) {
    event.preventDefault();
    if (searchCity.val().trim() !== "") {
        city = searchCity.val().trim();
        currentWeather(city);
    }
}

// AJAX call for current weather
function currentWeather(city) {
    var queryURL = "https://api.openweathermap.org/data/2.5/weather?q=" + city + "&APPID=" + APIKey;
    $.ajax({
        url: queryURL,
        method: "GET",
    }).then(function(response) {

        console.log(response);
        var weathericon = response.weather[0].icon;
        var iconurl = "https://openweathermap.org/img/wn/" + weathericon + "@2x.png";
        var date = new Date(response.dt * 1000).toLocaleDateString();

        $(currentCity).html(response.name + " <span class='text-slate-400 font-normal text-xl'>(" + date + ")</span>" + "<img src=" + iconurl + ">");

        var tempF = (response.main.temp - 273.15) * 1.80 + 32;
        $(currentTemperature).html((tempF).toFixed(2) + "&#8457;");
        $(currentHumidty).html(response.main.humidity + "%");

        var ws = response.wind.speed;
        var windsmph = (ws * 2.237).toFixed(1);
        $(currentWSpeed).html(windsmph + " MPH");

        showWeatherContent();

        UVIndex(response.coord.lon, response.coord.lat);
        forecast(response.id);

        if (response.cod == 200) {
            sCity = JSON.parse(localStorage.getItem("cityname"));
            if (sCity == null) {
                sCity = [];
                sCity.push(city.toUpperCase());
                localStorage.setItem("cityname", JSON.stringify(sCity));
                addToList(city);
            } else {
                if (find(city) > 0) {
                    sCity.push(city.toUpperCase());
                    localStorage.setItem("cityname", JSON.stringify(sCity));
                    addToList(city);
                }
            }
        }
    });
}

// Fetch and display UV Index with color coding
function UVIndex(ln, lt) {
    var uvqURL = "https://api.openweathermap.org/data/2.5/uvi?appid=" + APIKey + "&lat=" + lt + "&lon=" + ln;
    $.ajax({
        url: uvqURL,
        method: "GET"
    }).then(function(response) {
        var uv = response.value;
        var uvClass = "text-green-400";
        if (uv >= 3 && uv < 6)  uvClass = "text-yellow-400";
        if (uv >= 6 && uv < 8)  uvClass = "text-orange-400";
        if (uv >= 8 && uv < 11) uvClass = "text-red-400";
        if (uv >= 11)            uvClass = "text-purple-400";
        $(currentUvindex).html("<span class='" + uvClass + " font-bold'>" + uv + "</span>");
    });
}

// Display the 5-day forecast
function forecast(cityid) {
    var queryforcastURL = "https://api.openweathermap.org/data/2.5/forecast?id=" + cityid + "&appid=" + APIKey;
    $.ajax({
        url: queryforcastURL,
        method: "GET"
    }).then(function(response) {
        for (var i = 0; i < 5; i++) {
            var date = new Date((response.list[((i + 1) * 8) - 1].dt) * 1000).toLocaleDateString();
            var iconcode = response.list[((i + 1) * 8) - 1].weather[0].icon;
            var iconurl = "https://openweathermap.org/img/wn/" + iconcode + ".png";
            var tempK = response.list[((i + 1) * 8) - 1].main.temp;
            var tempF = (((tempK - 273.5) * 1.80) + 32).toFixed(2);
            var humidity = response.list[((i + 1) * 8) - 1].main.humidity;

            $("#fDate" + i).html(date);
            $("#fImg" + i).html("<img src=" + iconurl + ">");
            $("#fTemp" + i).html(tempF + "&#8457;");
            $("#fHumidity" + i).html(humidity + "%");
        }
    });
}

// Dynamically add city to search history list
function addToList(c) {
    var listEl = $("<li>" + c.toUpperCase() + "</li>");
    $(listEl).attr("data-value", c.toUpperCase());
    $(".list-group").append(listEl);
}

// Re-search when a history item is clicked
function invokePastSearch(event) {
    var liEl = event.target;
    if (event.target.matches("li")) {
        city = liEl.textContent.trim();
        currentWeather(city);
    }
}

// Load last searched city from localStorage on page load
function loadlastCity() {
    $("ul").empty();
    var sCity = JSON.parse(localStorage.getItem("cityname"));
    if (sCity !== null) {
        sCity = JSON.parse(localStorage.getItem("cityname"));
        for (var i = 0; i < sCity.length; i++) {
            addToList(sCity[i]);
        }
        city = sCity[i - 1];
        currentWeather(city);
    }
}

// Clear search history
function clearHistory(event) {
    event.preventDefault();
    sCity = [];
    localStorage.removeItem("cityname");
    document.location.reload();
}

// Click Handlers
$("#search-button").on("click", displayWeather);
$(document).on("click", invokePastSearch);
$(window).on("load", loadlastCity);
$("#clear-history").on("click", clearHistory);

// Enter key triggers search
$("#search-city").on("keypress", function(event) {
    if (event.which === 13) {
        event.preventDefault();
        displayWeather(event);
    }
});
