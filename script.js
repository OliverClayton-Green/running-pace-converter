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



function clearOtherFields(sourceUnit) {










    for (const [unit, field] of Object.entries(inputFields)) {

        if (unit !== sourceUnit) {
            field.value = "";
        }

    }

}

// Remove previous error messages and invalid states 

function resetValidation() {

    validationMessage.textContent = "";

    for (const field of Object.values(inputFields)) {

        field.removeAttribute("aria-invalid"); 

    }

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



    // Update the remaining three input fields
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



// Clear all input fields and validation messages

function clearAllFields() {

    for (const field of Object.values(inputFields)) {

        field.value = "";

    }

    resetValidation();

}



// Have the Escape key clear all input fields as well

document.addEventListener("keydown", (event) => {
    
    if (event.key === "Escape") {
        clearAllFields();
    }   

});

// Set the input fields to a 20-minute 5K pace

const set5kPaceButton = document.getElementById("20min-5k-pace");

    set5kPaceButton.addEventListener("click", () => {

    const paceInMinutes = 20 / 5; // 4 minutes per km

    inputFields["min-km"].value = formatPace(paceInMinutes);

    updateConversions("min-km");

})

// Set the input fields to an 18-minute 5K pace

const set18min5kPaceButton = document.getElementById("18min-5k-pace");

    set18min5kPaceButton.addEventListener("click", () => {

    const paceInMinutes = 18 / 5; // 3.6 minutes per km

    inputFields["min-km"].value = formatPace(paceInMinutes);
    
    updateConversions("min-km");

})

// Set the input fields to a 40-minute 10K pace

const set40min10kPaceButton = document.getElementById("40min-10k-pace");

    set40min10kPaceButton.addEventListener("click", () => {

    const paceInMinutes = 40 / 10; // 4 minutes per km

    inputFields["min-km"].value = formatPace(paceInMinutes);

    updateConversions("min-km");

})

