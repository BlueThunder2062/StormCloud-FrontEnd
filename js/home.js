console.log("home.js loaded");

const backendString = "https://stormcloud-backend.onrender.com";//"http://localhost:3000";

//components
const waitScreen = document.getElementById("waitForConnection");
const mainScreen = document.getElementById("page-wrapper");
const txtAnnouncement = document.getElementById("announcement-text");
const txtUsername = document.getElementById("username-display");
const imgUserIcon = document.getElementById("userIcon");
const imgUserBorder = document.getElementById("userBorder");
//const voiceLoungeImage = document.getElementById("voiceLounge");
const gamesRankingImage = document.getElementById("gamesRanking");
const gameChallengesImage = document.getElementById("gameChallenges");
const gamesBingoImage = document.getElementById("gamesBingo");
const guessCharacterImage = document.getElementById("guessTheCharacter");
const shopImage = document.getElementById("shop");

//1 out of this number that you'll get an alternate mouse on image for Games Bingo
const oddsOfGettingGamesBingoRareImage = 1000

//component that allows the user to input a file
const fileInput = document.getElementById("fileInput");

//hides the screen at the start
mainScreen.style.visibility = "hidden";

fetch(backendString + "/checkSession", {
    method: "POST",
    credentials: "include"   // ← sends the real session cookie automatically
})
.then(res => res.json())
.then(data => {
    if (data.valid) {
        
        //valid data so user can stay
        //get the home page data and display it

        //gets rid of the disclaimer and shows the main screen
        waitScreen.style.display = "none";
        mainScreen.style.visibility = "visible";

        getAndDisplayHomePageData();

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

//gets and displays the home page data
function getAndDisplayHomePageData(){

    fetch(backendString + "/getHomePageData", {
        method: "POST",
        credentials: "include"   // ← sends the real session cookie automatically
    })
    .then(res => res.json())
    .then(data => {

        //handle displaying data here

        txtAnnouncement.textContent = data.announcement;
        txtUsername.textContent = data.username;

        if (data.currentBorder && data.currentBorder != "null") {
            imgUserBorder.src =
                `images/ShopItems/${data.currentBorder}`;
        }

        /*
        if(data.profilePic != null){

            imgUserIcon.src = data.profilePic;

        }*/

        if(data.scrollAnnouncement){

            makeAnnouncementScroll();

        }
        else{

            makeAnnouncementNotMove();

        }

        displayProfilePic();
        
    })
    .catch(err => {
        
        //console.log(err);
        window.location.href = "index.html";

    });

}

function displayProfilePic(){

    fetch(backendString + "/getUserProfilePic", {
        method: "POST",
        credentials: "include"   // ← sends the real session cookie automatically
    })
    .then(res => res.json())
    .then(data => {

        //handle displaying data here

        if(data.profilePic != null){

            imgUserIcon.src = data.profilePic;

        }
        
    })
    .catch(err => {
        
        //console.log(err);
        window.location.href = "index.html";

    });

}

const currentDate = new Date();

const month = currentDate.getMonth(); // 0 = Jan, 11 = Dec
const day = currentDate.getDate();

if (
    (month === 11 && day >= 1) || // Dec 1 - Dec 31
    (month === 0 && day <= 5)     // Jan 1 - Jan 5
) {

    makeChristmasColors();

} else {
    
    makeDefaultColors();

}


function makeDefaultColors(){

    // Change background color of ALL image tiles and the scroll bar
    document.documentElement.style.setProperty('--tile-bg', '#524c59');

    // Change background color BEHIND the images (the grid background)
    document.documentElement.style.setProperty('--bg', '#2d2d31');

    // Change background color of the announcement bar
    document.documentElement.style.setProperty('--announcement-bg', '#464961');

    // Change background color of the list items and scroll bar
    document.documentElement.style.setProperty('--accent', '#2d2d31');

    // Change TEXT color of the list items
    document.documentElement.style.setProperty('--text-color', '#bfdaec');

    // Change TEXT color of the announcement bar
    document.documentElement.style.setProperty('--announcement-text', '#bfdaec');

    //Change user menu background
    document.documentElement.style.setProperty('--sidebar-bg', '#524c59');

    // Change TEXT color of the username
    document.documentElement.style.setProperty('--username-color', '#bfdaec');

    // Change TEXT color of the user's title
    document.documentElement.style.setProperty('--title-color', '#bfdaec');

}

function makeChristmasColors(){

    // Change background color of ALL image tiles and the scroll bar
    document.documentElement.style.setProperty('--tile-bg', '#ED1827');

    // Change background color BEHIND the images (the grid background)
    document.documentElement.style.setProperty('--bg', '#005415');

    // Change background color of the announcement bar
    document.documentElement.style.setProperty('--announcement-bg', '#A1000B');

    // Change background color of the list items and scroll bar
    document.documentElement.style.setProperty('--accent', '#2d2d31');/////////////////Didn't change as it is not seen when this pallete was made

    // Change TEXT color of the list items
    document.documentElement.style.setProperty('--text-color', '#bfdaec');/////////////////Didn't change as it is not seen when this pallete was made

    // Change TEXT color of the announcement bar
    document.documentElement.style.setProperty('--announcement-text', '#00B42C');

    //Change user menu background
    document.documentElement.style.setProperty('--sidebar-bg', '#540006');

    // Change TEXT color of the username
    document.documentElement.style.setProperty('--username-color', '#00B42C');

    // Change TEXT color of the user's title
    document.documentElement.style.setProperty('--title-color', '#00B42C');

}


//this makes the announcement not move and display on the left
function makeAnnouncementNotMove(){

    const el = document.getElementById("announcement-text");
    el.classList.add("static-announcement");

}

//makes the announcement scroll. (Already does it by default)
function makeAnnouncementScroll() {

    const el = document.getElementById("announcement-text");
    el.classList.remove("static-announcement");

}

//updates when the scroll resets depending on the length of text
function updateAnnouncementSpeed() {
    const el = document.getElementById("announcement-text");

    // Measure how wide the text actually is
    const textWidth = el.scrollWidth;

    // Choose a speed factor (bigger = faster)
    const speedFactor = 80; // pixels per second

    // Calculate duration based on text length
    const duration = (textWidth / speedFactor);

    // Apply the duration to the animation
    el.style.animationDuration = duration + "s";
}

// Run once on load
//updateAnnouncementSpeed();

//takes user to user settings
imgUserIcon.addEventListener("click", () => window.location.href = "userSettings.html");


/*
//Takes user to voice chat lounge
voiceLoungeImage.addEventListener("click", () => window.location.href = "voiceChatLounge.html");


//makes it so the hover image is displayed when the mouse is hovered over
voiceLoungeImage.addEventListener("mouseenter", () => {
    voiceLoungeImage.src = "images/VoiceChatIconMouseOn.png";
});
voiceLoungeImage.addEventListener("mouseleave", () => {
    voiceLoungeImage.src = "images/VoiceChatIconMouseOff.png";
});*/


//Takes user to games ranking
gamesRankingImage.addEventListener("click", () => window.location.href = "gamesRanking.html");

//makes it so the hover image is displayed when the mouse is hovered over
gamesRankingImage.addEventListener("mouseenter", () => {
    gamesRankingImage.src = "images/GamesRankingMouseOn.png";
});
gamesRankingImage.addEventListener("mouseleave", () => {
    gamesRankingImage.src = "images/GamesRankingMouseOff.png";
});

//Takes user to game challenges
gameChallengesImage.addEventListener("click", () => window.location.href = "gamesChallenges.html");

//makes it so the hover image is displayed when the mouse is hovered over
gameChallengesImage.addEventListener("mouseenter", () => {
    gameChallengesImage.src = "images/GameChallengesMouseOn.png";
});
gameChallengesImage.addEventListener("mouseleave", () => {
    gameChallengesImage.src = "images/GameChallengesMouseOff.png";
});

gamesBingoImage.addEventListener("click", () => window.location.href = "gamesBingo.html");

//makes it so the hover image is displayed when the mouse is hovered over
gamesBingoImage.addEventListener("mouseenter", () => {

    //random number formula
    //Math.floor(Math.random() * (max - min + 1)) + min;

    let randomNum = Math.floor(Math.random() * (oddsOfGettingGamesBingoRareImage - 0 + 1)) + 0;

    if(randomNum == 27)
    {

        randomNum = Math.floor(Math.random() * (2 - 0 + 1)) + 0;

        if(randomNum == 0){

            gamesBingoImage.src = "images/GamesBingoMouseOnCheckerBoard.png";

        }
        else if(randomNum == 1){

            gamesBingoImage.src = "images/GamesBingoMouseOnHeart.png";

        }
        else{

            gamesBingoImage.src = "images/GamesBingoMouseOnSmile.png";

        }

    }
    else
    {

        randomNum = Math.floor(Math.random() * (11 - 0 + 1)) + 0;

        gamesBingoImage.src = "images/GamesBingoMouseOn" + randomNum + ".png";

    }

});
gamesBingoImage.addEventListener("mouseleave", () => {
    gamesBingoImage.src = "images/GamesBingoMouseOff.png";
});

//Takes user to guess the character
guessCharacterImage.addEventListener("click", () => window.location.href = "guessTheCharacter.html");

//makes it so the hover image is displayed when the mouse is hovered over
guessCharacterImage.addEventListener("mouseenter", () => {
    guessCharacterImage.src = "images/GuessTheCharacterMouseOn.png";
});
guessCharacterImage.addEventListener("mouseleave", () => {
    guessCharacterImage.src = "images/GuessTheCharacterMouseOff.png";
});

//Takes user to the shop
shopImage.addEventListener("click", () => window.location.href = "shop.html");

//makes it so the hover image is displayed when the mouse is hovered over
shopImage.addEventListener("mouseenter", () => {
    shopImage.src = "images/ShopMouseOn.png";
});
shopImage.addEventListener("mouseleave", () => {
    shopImage.src = "images/ShopMouseOff.png";
});