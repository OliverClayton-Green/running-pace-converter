// Racer Pacer - Running Speed and Pace Converter

// Conversion constant 
const KM_PER_MILE = 1.609344;

const MIN_KPH = 0.1;
const MAX_KPH = 100;

// Convert unit into km/h 
function toKph(value, unit) {

    switch (unit) {

        case "mph":
            return value * KM_PER_MILE;

        case "kph":
            return value;

        case "min-mile":
            return (60 / value) * KM_PER_MILE;

        case "min-km":
            return 60 / value;

        default:
            throw new Error("Invalid unit");
    }

}

// Convert km/h  into any supported unit
function fromKph(value, unit) {

    switch (unit) {

        case "mph":
            return value / KM_PER_MILE;

        case "kph":
            return value;

        case "min-mile":
            return (60 * KM_PER_MILE) / value;

        case "min-km":
            return 60 / value;

        default:
            throw new Error("Invalid unit");
    }

}

// Uses the above functions to convert between any two supported units
function convertSpeed(value, fromUnit, toUnit) {

    // Convert the input value to km/h
    const kphValue = toKph(value, fromUnit);

    // Convert the km/h value to the desired output unit
    return fromKph(kphValue, toUnit);
}

// Function that accepts a value and returns all four converted values in an object
function convertAll(value, unit) {

    const kphValue = toKph(value, unit);

    return {
        mph: fromKph(kphValue, "mph"),
        kph: fromKph(kphValue, "kph"),
        minMile: fromKph(kphValue, "min-mile"),
        minKm: fromKph(kphValue, "min-km")
    };
}


// DOM elements 
const inputFields = {
    "mph": document.getElementById("mph"),
    "kph": document.getElementById("kph"),
    "min-mile": document.getElementById("min-mile"),
    "min-km": document.getElementById("min-km")
};

const clearButton = document.getElementById("clear");
const validationMessage = document.getElementById("validation-message");

// Race calculator DOM elements
const raceFields = {

    distance: document.getElementById("race-distance"),

    hours: document.getElementById("race-hours"),

    minutes: document.getElementById("race-minutes"),

    seconds: document.getElementById("race-seconds")

};

// Validate and convert user input into a numerical value
function parseInput(value, unit) {

    const text = value.trim();

    const isPace = unit === "min-mile" || unit === "min-km";

    // Check for valid minutes and seconds notation
    if (isPace && /^\d+:\d{1,2}(\.\d+)?$/.test(text)) {


        const [minutes, seconds] = text.split(":").map(Number);

        if (seconds >= 60) {
            return NaN;
        }

        return minutes + seconds / 60;

    }

    // Check for valid decimal notation
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) {
        return NaN;

    }

    return Number(text);

}

// Format decimal minutes as minutes and seconds 
function formatPace(value) {

    const totalTenths = Math.round(value * 600);

    const minutes = Math.floor(totalTenths / 600);

    const seconds = (totalTenths % 600) / 10;

    return `${minutes}:${seconds.toFixed(1).padStart(4, "0")}`;

}

// Clear every input except the one being edited 
function clearOtherFields(sourceUnit = null) {

    for (const [unit, field] of Object.entries(inputFields)) {

        if (unit !== sourceUnit) {
            field.value = "";
        }

    }

}

// Remove previous error messages and invalid states
function resetValidation() {

    validationMessage.textContent = "";

    const fields = [
        ...Object.values(inputFields),
        ...Object.values(raceFields)
    ];

    for (const field of fields) {

        field.removeAttribute("aria-invalid");

    }

}

// Display validation feedback for the race calculator
function showRaceError(message, invalidFields) {

    for (const field of invalidFields) {

        field.setAttribute("aria-invalid", "true");

    }

    validationMessage.textContent = message;

}

// Display feedback for invalid input 
function showInputError(sourceUnit, message) {

    clearOtherFields(sourceUnit);

    inputFields[sourceUnit].setAttribute("aria-invalid", "true");

    validationMessage.textContent = message;

}

// Function that accepts a speed in km/h and returns true or false 
function isValidKph(kph) {

    return Number.isFinite(kph) && kph >= MIN_KPH && kph <= MAX_KPH;

}

// Display the converted speeds and paces
function displayConversions(kph, sourceUnit = null) {

    for (const [unit, field] of Object.entries(inputFields)) {

        if (unit === sourceUnit) {
            continue;
        }

        const convertedValue = fromKph(kph, unit);

        if (unit === "min-mile" || unit === "min-km") {

            field.value = formatPace(convertedValue);

        } else {

            field.value = convertedValue.toFixed(1);

        }

    }

}

// Update all other input fields
function updateConversions(sourceUnit) {

    resetValidation();

    const sourceField = inputFields[sourceUnit];
    const rawValue = sourceField.value;

    // Check for invalid numerical input
    if (sourceField.validity.badInput) {

        showInputError(sourceUnit, "Enter a valid number.");
        return;

    }

    // Allow the user to clear an input
    if (rawValue.trim() === "") {

        clearOtherFields(sourceUnit);
        return;

    }

    // Parse and validate the input
    const value = parseInput(rawValue, sourceUnit);

    if (!Number.isFinite(value) || value <= 0) {

        showInputError(
            sourceUnit,
            "Enter a positive speed or a valid pace, such as 4:30."
        );

        return;

    }

    // Convert to our common base unit
    const kph = toKph(value, sourceUnit);

    // Validate the converted speed
    if (!isValidKph(kph)) {

        showInputError(
            sourceUnit,
            "Enter a speed equivalent to 0.1–100 km/h."
        );

        return;

    }

    displayConversions(kph, sourceUnit);

}

// Calculate the required pace for a custom race target
function updateRacePace() {

    resetValidation();

    clearOtherFields();

    const fields = Object.values(raceFields);

    // Identify invalid numerical inputs
    const badFields = fields.filter(
        field => field.validity.badInput
    );

    if (badFields.length > 0) {

        showRaceError(
            "Enter valid numbers for your race target.",
            badFields
        );

        return;

    }

    // Identify negative or non-finite values
    const invalidFields = fields.filter(field => {

        const value = Number(field.value);

        return !Number.isFinite(value) || value < 0;

    });

    if (invalidFields.length > 0) {

        showRaceError(
            "Enter positive or zero numerical values.",
            invalidFields
        );

        return;

    }

    // Retrieve numerical input values
    const distance = Number(raceFields.distance.value);
    const hours = Number(raceFields.hours.value);
    const minutes = Number(raceFields.minutes.value);
    const seconds = Number(raceFields.seconds.value);

    // Identify which time fields have been filled in
    const timeFields = [
        raceFields.hours,
        raceFields.minutes,
        raceFields.seconds
    ];

    const enteredTimeFields = timeFields.filter(
        field => field.value !== ""
    );

    // Wait until distance and time have been entered
    if (raceFields.distance.value === "" ||
        enteredTimeFields.length === 0) {

        return;

    }

    // Convert the target time into minutes
    const totalMinutes = hours * 60 + minutes + seconds / 60;

    // Validate the distance
    if (distance <= 0) {

        showRaceError(
            "Enter a distance greater than zero.",
            [raceFields.distance]
        );

        return;

    }

    // Validate the finishing time
    if (totalMinutes <= 0 || !Number.isFinite(totalMinutes)) {

        showRaceError(
            "Enter a valid target time greater than zero.",
            enteredTimeFields
        );

        return;

    }

    // Calculate speed in kilometres per hour
    const kph = distance * 60 / totalMinutes;

    // Validate the calculated speed
    if (!isValidKph(kph)) {

        showRaceError(
            "Enter a race target equivalent to 0.1–100 km/h.",
            [raceFields.distance, ...enteredTimeFields]
        );

        return;

    }

    // Display all four converted values
    displayConversions(kph);

}


// Listen for changes to race target inputs
for (const field of Object.values(raceFields)) {

    field.addEventListener("input", updateRacePace);

}

// Listen for changes to the speed converter inputs
for (const [unit, field] of Object.entries(inputFields)) {

    field.addEventListener("input", () => {

        clearRaceTarget();

        updateConversions(unit);

    });

}

// Clear both calculators and validation feedback
function clearAllFields() {

    clearOtherFields();

    clearRaceTarget();

    resetValidation();

}

// Populate the race calculator with a preset target
function setRacePace(distanceKm, timeMinutes) {

    raceFields.distance.value = distanceKm;

    raceFields.hours.value = "";

    raceFields.minutes.value = timeMinutes;

    raceFields.seconds.value = "";

    updateRacePace();

}

// Set the race distance without changing the target time
function setRaceDistance(distanceKm) {

    raceFields.distance.value = distanceKm;

    updateRacePace();

}


// Listen for the clear button click event
clearButton.addEventListener("click", clearAllFields);


// Have the Escape key clear all input fields as well

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        clearAllFields();
    }

});

// Clear the race target inputs
function clearRaceTarget() {

    for (const field of Object.values(raceFields)) {

        field.value = "";

    }

}

// Race preset buttons
document.getElementById("20min-5k-pace")
    .addEventListener("click", () => setRacePace(5, 20));

document.getElementById("18min-5k-pace")
    .addEventListener("click", () => setRacePace(5, 18));

document.getElementById("40min-10k-pace")
    .addEventListener("click", () => setRacePace(10, 40));

document.getElementById("25min-5k-pace")
    .addEventListener("click", () => setRacePace(5, 25));

document.getElementById("45min-10k-pace")
    .addEventListener("click", () => setRacePace(10, 45));

document.getElementById("90min-halfmarathon")
    .addEventListener("click", () => setRacePace(21.0975, 90));

// Race distance shortcut buttons
document.getElementById("distance-5k")
    .addEventListener("click", () => setRaceDistance(5));

document.getElementById("distance-10k")
    .addEventListener("click", () => setRaceDistance(10));

document.getElementById("distance-half")
    .addEventListener("click", () => setRaceDistance(21.0975));

document.getElementById("distance-marathon")
    .addEventListener("click", () => setRaceDistance(42.195));

// Theme switcher DOM element
const themeToggle = document.getElementById("theme-toggle");
const themeLabel = document.getElementById("theme-label");

// Apply the selected colour theme
function applyTheme(theme) {

    document.documentElement.dataset.theme = theme;

    themeLabel.textContent =
        theme === "dark" ? "Light mode" : "Dark mode";

}

// Switch themes and remember the user's preference
themeToggle.addEventListener("click", () => {

    const currentTheme =
        document.documentElement.dataset.theme;

    const newTheme =
        currentTheme === "light" ? "dark" : "light";

    applyTheme(newTheme);

    try {

        localStorage.setItem("racer-pacer-theme", newTheme);

    } catch (error) {

        console.warn("Unable to save theme preference.");

    }

});

// Restore the user's saved theme on page load
let initialTheme =
    document.documentElement.dataset.theme === "light"
        ? "light"
        : "dark";

try {

    const savedTheme = localStorage.getItem("racer-pacer-theme");

    if (savedTheme === "dark" || savedTheme === "light") {

        initialTheme = savedTheme;

    }

} catch (error) {

    console.warn("Unable to load theme preference.");

}

applyTheme(initialTheme);
