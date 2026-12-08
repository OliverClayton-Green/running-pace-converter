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

