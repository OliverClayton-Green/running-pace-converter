// Racer Pacer - Running Speed and Pace Converter

// Conversion constant 
const KM_PER_MILE = 1.609344;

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


// Convert a user input into a numerical value 

function parseInput(value) {

    const text = value.trim();

    if (text === "") {
        return NaN;
    }

    if (text.includes(":")) {

        const parts = text.split(":");

        if (!/^\d+:\d{1,2}(\.\d+)?$/.test(text)) {
            return NaN;
        }

        const minutes = Number(parts[0]);
        const seconds = Number(parts[1]);

        if (seconds >= 60) {
            return NaN;
        }

        return minutes + seconds / 60;

    } 

    return Number(text);

}

// Format decimal minutes as minutes and seconds 

function formatPace(value) {

    const totalTenths = Math.round(value * 600);

    const minutes = Math.floor(totalTenths / 600);

    const seconds = Math.round((totalTenths % 600) / 10);

    return `${minutes}:${seconds.toFixed(1).padStart(4, "0")}`;

}

// Update all input fields based on the value and unit provided


// Update all other input fields
function updateConversions(sourceUnit) {

    const rawValue = inputFields[sourceUnit].value;

    const value = parseInput(rawValue);

    if (!Number.isFinite(value) || value <= 0) {

        for (const [unit, field] of Object.entries(inputFields)) {

            if (unit !== sourceUnit) {
                field.value = "";
            }

        }

        return;

    }

    const kph = toKph(value, sourceUnit);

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

// Listen for changes to any input field 

for (const [unit, field] of Object.entries(inputFields)) {

    field.addEventListener("input", () => {

        updateConversions(unit);

    });

}

// Reusable function to clear all input fields

function clearAllFields() {

    for (const field of Object.values(inputFields)) {

        field.value = "";

    }

}   


// Clear all input fields 

clearButton.addEventListener("click", clearAllFields);

// Have the Escape key clear all input fields as well

document.addEventListener("keydown", (event) => {
    
    if (event.key === "Escape") {
        clearAllFields();
    }   

});

// Set the input fields to a 20-minute 5K pace

const set5kPaceButton = document.getElementById("set-5k-pace");

    set5kPaceButton.addEventListener("click", () => {

    const paceInMinutes = 20 / 5; // 4 minutes per km

    inputFields["min-km"].value = formatPace(paceInMinutes);

    updateConversions("min-km");

});



