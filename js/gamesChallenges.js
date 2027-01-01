console.log("gamesChallenges.js loaded");

const backendString = "https://stormcloud-backend.onrender.com";//"http://localhost:3000";

//components
const waitScreen = document.getElementById("waitForConnection")
const mainScreen = document.getElementById("app-container")
const addShortChallengeBtn = document.getElementById("addShortChallengeBtn")
const addLongChallengeBtn = document.getElementById("addLongChallengeBtn")
const entireScreen = document.getElementById("pageWrapper")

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

addShortChallengeBtn.disabled = true;
addLongChallengeBtn.disabled = true;

let currentGame = null;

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

addShortChallengeBtn.addEventListener("click", () => {

    console.log("Short Button clicked!");

});

addLongChallengeBtn.addEventListener("click", () => {

    console.log("Long Button clicked!");

});