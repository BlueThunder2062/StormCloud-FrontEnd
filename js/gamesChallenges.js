console.log("gamesChallenges.js loaded");

const backendString = "https://stormcloud-backend.onrender.com";//"http://localhost:3000";

//components
const waitScreen = document.getElementById("waitForConnection")
const mainScreen = document.getElementById("app-container")
const addShortChallengeBtn = document.getElementById("addShortChallengeBtn")
const addLongChallengeBtn = document.getElementById("addLongChallengeBtn")
const entireScreen = document.getElementById("pageWrapper")
const gameNameDisplay = document.getElementById("selectedGameName");
const searchTextBox = document.getElementById("gameFilter");

//hides the screen at the start
entireScreen.style.visibility = "hidden";

let userId;

fetch(backendString + "/checkSession", {
    method: "POST",
    credentials: "include"   // ← sends the real session cookie automatically
})
.then(res => res.json())
.then(async data => {
    if (data.valid) {
        
        //valid data so user can stay
        //get the home page data and display it

        //gets rid of the disclaimer and shows the main screen
        waitScreen.style.display = "none";
        entireScreen.style.visibility = "visible";

        userId = data.userId;

        await getGames();

        sortGames();

        displayGames("");

    } else {
        
        window.location.href = "index.html";

    }
})
.catch(err => {
    
    window.location.href = "index.html";

});

//Heartbeat that keeps the server awake as long as the user is on the website
import { startHeartbeat } from "./heartbeat.js";
startHeartbeat(backendString + "/ping");

//addShortChallengeBtn.disabled = true;
//addLongChallengeBtn.disabled = true;

let currentGame = null;
let currentChallengeType = null;

let games;

async function getGames() {
    try {
        const response = await fetch(backendString + "/getGamesChallengesPageData");

        if (!response.ok) {
            throw new Error("Failed to retrieve games");
        }

        games = await response.json();
    }
    catch (error) {
        console.error("Error retrieving games:", error);
    }
}

searchTextBox.addEventListener("input", () => {
    displayGames(searchTextBox.value);
});

// Sort games alphabetically by name
function sortGames() {
    games.sort((a, b) => a.name.localeCompare(b.name));
}

function displayGames(searchString) {
    const gamesList = document.getElementById("gamesList");

    // Clear the existing list
    gamesList.innerHTML = "";

    games.forEach(game => {
        // Check if the game's name contains the search string
        if (game.name.toLowerCase().includes(searchString.toLowerCase())) {
            const gameDiv = document.createElement("div");

            gameDiv.className = "gameItem";
            gameDiv.textContent = game.name;

            // Add click event
            gameDiv.addEventListener("click", () => {
                console.log("Clicked game:", game.name);

                currentGame = game;

                gameNameDisplay.textContent = game.name;

                displayChallenges(game);

            });

            gamesList.appendChild(gameDiv);
        }
    });
}

function displayChallenges(game) {
    const quickChallenges = document.getElementById("quickChallenges");
    const longChallenges = document.getElementById("longChallenges");

    // Clear existing challenges
    quickChallenges.innerHTML = "";
    longChallenges.innerHTML = "";

    // Add short challenges
    game.quickChallenges.forEach(challenge => {
        const challengeDiv = document.createElement("div");

        challengeDiv.className = "challengeRow";
        challengeDiv.textContent = challenge;

        quickChallenges.appendChild(challengeDiv);
    });

    // Add long challenges
    game.longChallenges.forEach(challenge => {
        const challengeDiv = document.createElement("div");

        challengeDiv.className = "challengeRow";
        challengeDiv.textContent = challenge;

        longChallenges.appendChild(challengeDiv);
    });
}

function openChallengePopup(challengeType) {
    const popup = document.getElementById("addChallengePopup");
    const title = document.getElementById("popupTitle");
    const input = document.getElementById("newChallengeInput");

    // Set title based on challenge type
    if (challengeType === "quick") {
        title.textContent = "Add Quick Challenge";
    }
    else {
        title.textContent = "Add Long Challenge";
    }

    if(currentGame == null){

        return;

    }

    // Clear previous input
    input.value = "";

    // Show popup
    popup.style.display = "flex";

    // Automatically focus textbox
    input.focus();
}

addShortChallengeBtn.addEventListener("click", () => {

    console.log("Short Button clicked!");

    currentChallengeType = "quick";

    openChallengePopup("quick");

});

addLongChallengeBtn.addEventListener("click", () => {

    console.log("Long Button clicked!");

    currentChallengeType = "long";

    openChallengePopup("long");

});

const popup = document.getElementById("addChallengePopup");
const input = document.getElementById("newChallengeInput");

// Cancel button
document.getElementById("cancelChallengeBtn").addEventListener("click", () => {
    popup.style.display = "none";
});

// Confirm button
document.getElementById("confirmChallengeBtn").addEventListener("click", () => {
    const challengeText = input.value.trim();

    if (challengeText === "") {
        return;
    }

    console.log("Challenge Type:", currentChallengeType);
    console.log("Challenge Text:", challengeText);

    addChallenge(currentChallengeType, challengeText);

    popup.style.display = "none";
});

async function addChallenge(challengeType, challengeText) {
    if (!currentGame) {
        console.error("No game selected");
        return false;
    }

    try {
        console.log("Game name being sent:", JSON.stringify(currentGame.name));
        const response = await fetch(backendString + "/addGameChallenge", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                challengeType: challengeType,
                gameName: currentGame.name,
                challengeText: challengeText
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Failed to add challenge: ${errorData}`);
        }

        // Update the local game object
        if (challengeType === "quick") {
            currentGame.quickChallenges.push(challengeText);
        }
        else {
            currentGame.longChallenges.push(challengeText);
        }

        // Refresh the displayed challenges
        displayChallenges(currentGame);

        return true;
    }
    catch (error) {
        console.error("Error adding challenge:", error);
        return false;
    }
}