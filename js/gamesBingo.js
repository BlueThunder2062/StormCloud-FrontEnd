console.log("gamesBingo.js loaded");

const backendString = "https://stormcloud-backend.onrender.com";//"http://localhost:3000";

//components
const waitScreen = document.getElementById("waitForConnection")

const selectFileScreen = document.getElementById("screen1");
const createGameScreen = document.getElementById("screen2");
const gameScreen = document.getElementById("screen3");

let userId;

let currentBingoGameID;
let currentBingoGamePlayers = [];

fetch(backendString + "/checkSession", {
    method: "POST",
    credentials: "include"   // ← sends the real session cookie automatically
})
.then(res => res.json())
.then(async data => {
    if (data.valid) {
        
        //valid data so user can stay

        //gets rid of the disclaimer and shows the main screen
        waitScreen.style.display = "none";
        selectFileScreen.classList.remove("hidden");
        selectFileScreen.classList.add("screen");

        userId = data.userId;

        displayBingoGames();

    } else {
        
        window.location.href = "index.html";

    }
})
.catch(err => {
    
    console.log(err);
    window.location.href = "index.html";

});

//Heartbeat that keeps the server awake as long as the user is on the website
import { startHeartbeat, stopHeartbeat } from "./heartbeat.js";
startHeartbeat(backendString + "/ping");

// Allow players, games, and challenges to be selected
document.querySelectorAll("#screen2 .selection-item").forEach(item => {

    item.addEventListener("click", () => {
        item.classList.toggle("selected");
    });

});

//changes how the board fits on the screen
function resizeBingoBoard() {
    const board = document.getElementById("bingoBoard");
    const area = document.querySelector(".bingo-board-area");

    if (!board || !area) return;

    const boardSize = parseInt(
        getComputedStyle(board).getPropertyValue("--board-size")
    );

    if (!Number.isInteger(boardSize) || boardSize < 1) return;

    const styles = getComputedStyle(area);

    const availableWidth =
        area.clientWidth -
        parseFloat(styles.paddingLeft) -
        parseFloat(styles.paddingRight);

    const availableHeight =
        area.clientHeight -
        parseFloat(styles.paddingTop) -
        parseFloat(styles.paddingBottom);

    const gap = 15;

    const squareWidth =
        (availableWidth - gap * (boardSize - 1)) / boardSize;

    const squareHeight =
        (availableHeight - gap * (boardSize - 1)) / boardSize;

    // Minimum square size before scrolling begins
    const minSquareSize = 80;

    // Maximum square size
    const maxSquareSize = 250;

    const squareSize = Math.max(
        minSquareSize,
        Math.min(maxSquareSize, squareWidth, squareHeight)
    );

    board.style.setProperty("--square-size", `${squareSize}px`);
}

//runs the function once so it fits properly on the user's screen and then runs it when the screen resizes
//resizeBingoBoard();
window.addEventListener("resize", resizeBingoBoard);

//Sets the size of the bingo board. eg. makes it a 9x9 or a 2x2 or a 3x3 ect.
function setBingoBoardSize(size) {
    const board = document.getElementById("bingoBoard");

    // Set the number of rows and columns
    board.style.setProperty("--board-size", size);

    // Resize squares to fit the available space
    resizeBingoBoard();
}

//this add a square to the bingo board so you can create it dynamically.
function addBingoSquare(challengeText) {
    const board = document.getElementById("bingoBoard");

    const square = document.createElement("div");

    square.classList.add("bingo-square");
    square.textContent = challengeText;

    // Click event
    square.addEventListener("click", () => {
        console.log("Clicked:", challengeText);

        // Add whatever you want to happen when clicked here.
        test();
    });

    board.appendChild(square);
}

function clearBingoBoard() {
    const board = document.getElementById("bingoBoard");
    board.innerHTML = "";
}

//test();
function test(){
console.log("test");
    clearBingoBoard();

    setBingoBoardSize(3);

    addBingoSquare("Challenge 1");
    addBingoSquare("Challenge 2");
    addBingoSquare("Challenge 3");
    addBingoSquare("Challenge 4");
    addBingoSquare("Challenge 5");
    addBingoSquare("Challenge 6");
    addBingoSquare("Challenge 7");
    addBingoSquare("Challenge 8");
    addBingoSquare("Challenge 9");

}

function showErrorPopup(message) {
    document.getElementById("errorPopupMessage").textContent = message;
    document.getElementById("errorPopup").classList.remove("hidden");
}

document.getElementById("closeErrorPopup").addEventListener("click", () => {
    document.getElementById("errorPopup").classList.add("hidden");
});

function showConfirmPopup(title, message, buttonText, onConfirm) {

    document.getElementById("confirmPopupTitle").textContent = title;
    document.getElementById("confirmPopupMessage").textContent = message;
    document.getElementById("confirmActionBtn").textContent = buttonText;

    document.getElementById("confirmPopup").classList.remove("hidden");

    // Cancel button
    document.getElementById("cancelConfirmBtn").onclick = () => {
        document.getElementById("confirmPopup").classList.add("hidden");
    };

    // Confirm button
    document.getElementById("confirmActionBtn").onclick = () => {

        document.getElementById("confirmPopup").classList.add("hidden");

        onConfirm();

    };

}

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

const createGameBtn = document.getElementById("addGameBtn");

//this will contian the usernames and their ids
let allUsers;

//this will contian the names and who owns the games and the quick challenges and long challenges
let allGames;

createGameBtn.addEventListener("click", async () => {

    selectFileScreen.classList.remove("screen");
    selectFileScreen.classList.add("hidden");
    createGameScreen.classList.remove("hidden");

    const userResponse = await fetch(backendString + "/getAllUsers");
    const userData = await userResponse.json();

    allUsers = userData.users;

    const gameResponse = await fetch(backendString + "/getAllGamesAndChallenges");
    const gameData = await gameResponse.json();

    allGames = gameData.games;

    sortGamesAlphabetically();

    displaySelectableUsers();
    displaySelectableGames();

});

async function displayBingoGames() {

    try {

        // Retrieve all Bingo games
        const gamesResponse = await fetch(backendString + "/getAllBingoGames");
        const gamesData = await gamesResponse.json();

        // Retrieve all users
        const usersResponse = await fetch(backendString + "/getAllUsers");
        const usersData = await usersResponse.json();

        const bingoGames = gamesData.games;
        const users = usersData.users;

        const characterGrid = document.getElementById("characterGrid");

        // Remove existing game cards without removing the Create Game card
        characterGrid.querySelectorAll(".game-card").forEach(card => card.remove());

        // Create a card for each Bingo game
        bingoGames.forEach(game => {

            const gameCard = document.createElement("div");
            gameCard.classList.add("game-card");

            // Store the game's ID
            gameCard.dataset.gameId = game._id;

            // Display board size
            const gameValue = document.createElement("div");
            gameValue.classList.add("game-value");
            gameValue.textContent = game.boardSize + " x " + game.boardSize;

            // Convert player IDs to usernames
            const playerNames = game.users.map(userId => {

                const user = users.find(user => String(user._id) === String(userId));

                return user ? user.username : "Unknown Player";

            });

            // Display player names
            const playersText = document.createElement("p");
            playersText.textContent = playerNames.join(" | ");

            // Add elements to the card
            gameCard.appendChild(gameValue);
            gameCard.appendChild(playersText);

            // Detect when a game is clicked
            gameCard.addEventListener("click", () => {

                console.log("Selected Bingo game:", game._id);

                // Later, load the selected Bingo game here
                currentBingoGameID = game._id;

                selectFileScreen.classList.remove("screen");
                selectFileScreen.classList.add("hidden");
                gameScreen.classList.remove("hidden");

                document.getElementById("navigationBar").remove();

                displayBingoGamePlayers(currentBingoGameID);

            });

            characterGrid.appendChild(gameCard);

        });

    } catch (error) {

        console.error("Error displaying Bingo games:", error);

    }

}

function sortGamesAlphabetically() {
    allGames.sort((a, b) => a.name.localeCompare(b.name));
}

function displaySelectableUsers() {

    const playersColumn = document.getElementById("playersColumn");

    // Clear existing players
    playersColumn.innerHTML = "";

    // Add each user
    allUsers.forEach(user => {

        const playerDiv = document.createElement("div");
        playerDiv.classList.add("selection-item");

        playerDiv.textContent = user.username;

        // Store the user's ID
        playerDiv.dataset.userId = user._id;

        // Detect when the player is selected or unselected
        playerDiv.addEventListener("click", () => {

            playerDiv.classList.toggle("selected");

            displaySelectableGames();

            if (playerDiv.classList.contains("selected")) {
                console.log("Selected:", user.username);
            } else {
                console.log("Unselected:", user.username);
            }

        });

        playersColumn.appendChild(playerDiv);

    });

}

function displaySelectableGames() {

    const gamesColumn = document.getElementById("gamesColumn");

    // Clear existing games
    gamesColumn.innerHTML = "";

    // Get the IDs of all selected users
    const selectedUsers = Array.from(
        document.querySelectorAll("#playersColumn .selection-item.selected")
    ).map(player => player.dataset.userId);

    // Check each game
    allGames.forEach(game => {

        // Check whether every selected user owns this game
        const allPlayersOwnGame = selectedUsers.every(userId =>
            game.owners.some(ownerId => String(ownerId) === userId)
        );

        if (allPlayersOwnGame) {

            const gameDiv = document.createElement("div");
            gameDiv.classList.add("selection-item", "selected");
            gameDiv.textContent = game.name;

            // Detect when the game is selected or unselected
            gameDiv.addEventListener("click", () => {

                gameDiv.classList.toggle("selected");

                displaySelectableChallenges();

                if (gameDiv.classList.contains("selected")) {
                    console.log("Selected game:", game.name);
                } else {
                    console.log("Unselected game:", game.name);
                }

            });

            gamesColumn.appendChild(gameDiv);

        }

    });

    displaySelectableChallenges();

}

function displaySelectableChallenges() {

    const challengesColumn = document.getElementById("challengesColumn");

    // Clear existing challenges
    challengesColumn.innerHTML = "";

    // Check which challenge types are enabled
    const shortChecked = document.getElementById("shortChallenges").checked;
    const longChecked = document.getElementById("longChallenges").checked;

    // Get the names of all selected games
    const selectedGames = Array.from(
        document.querySelectorAll("#gamesColumn .selection-item.selected")
    ).map(game => game.textContent);

    // Go through each game
    allGames.forEach(game => {

        // Skip games that aren't selected
        if (!selectedGames.includes(game.name)) {
            return;
        }

        // Display short challenges if enabled
        if (shortChecked) {
            game.quickChallenges.forEach(challenge => {

                const challengeDiv = document.createElement("div");
                challengeDiv.classList.add("selection-item", "selected");

                // Detect when a challenge is selected or unselected
                challengeDiv.addEventListener("click", () => {

                    challengeDiv.classList.toggle("selected");

                    if (challengeDiv.classList.contains("selected")) {
                        console.log("Selected challenge:", challengeDiv.textContent);
                    } else {
                        console.log("Unselected challenge:", challengeDiv.textContent);
                    }

                });

                challengeDiv.textContent = game.name + " | " + challenge;

                challengesColumn.appendChild(challengeDiv);

            });
        }

        // Display long challenges if enabled
        if (longChecked) {
            game.longChallenges.forEach(challenge => {

                const challengeDiv = document.createElement("div");
                challengeDiv.classList.add("selection-item", "selected");
                
                // Detect when a challenge is selected or unselected
                challengeDiv.addEventListener("click", () => {

                    challengeDiv.classList.toggle("selected");

                    if (challengeDiv.classList.contains("selected")) {
                        console.log("Selected challenge:", challengeDiv.textContent);
                    } else {
                        console.log("Unselected challenge:", challengeDiv.textContent);
                    }

                });

                challengeDiv.textContent = game.name + " | " + challenge;

                challengesColumn.appendChild(challengeDiv);

            });
        }

    });

}

document.getElementById("shortChallenges").addEventListener("change", displaySelectableChallenges);

document.getElementById("longChallenges").addEventListener("change", displaySelectableChallenges);

document.getElementById("createBingoGameBtn").addEventListener("click", async () => {

    // Get the board size as a number
    const boardSize = Number(document.getElementById("boardSize").value);

    if (!Number.isInteger(boardSize) || boardSize < 1) {
        showErrorPopup("Board size must be a positive whole number.");
        return;
    }

    // Get the text of all selected challenges
    const selectedChallenges = Array.from(
        document.querySelectorAll("#challengesColumn .selection-item.selected")
    ).map(challenge => challenge.textContent);

    if(selectedChallenges.length < (boardSize * boardSize)){

        showErrorPopup("Not enough challenges selected for given board size.");
        return;

    }

    // Get the IDs of all selected users
    const selectedUsers = Array.from(
        document.querySelectorAll("#playersColumn .selection-item.selected")
    ).map(player => player.dataset.userId);

    if(selectedUsers.length < 1){

        showErrorPopup("You must select at least one player.");
        return;

    }

    await createBingoGame(boardSize, selectedChallenges, selectedUsers);

    // Success
    location.reload();

});

async function createBingoGame(boardSize, selectedChallenges, selectedUsers) {

    try {

        const response = await fetch(backendString + "/createBingoGame", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                boardSize: boardSize,
                challenges: selectedChallenges,
                users: selectedUsers
            })
        });

        if (!response.ok) {
            showErrorPopup("Failed to create Bingo game.");
            return;
        }

        const data = await response.json();

        console.log("Bingo game created:", data);

    } catch (error) {

        console.error("Error creating Bingo game:", error);
        showErrorPopup("Could not connect to the server.");

    }

}

async function displayBingoGamePlayers(gameId) {

    try {

        // Retrieve the players from the server
        const response = await fetch(backendString + "/getBingoGamePlayers/" + gameId);

        if (!response.ok) {
            console.error("Failed to retrieve Bingo game players.");
            return;
        }

        const data = await response.json();

        // Store the players for later use
        currentBingoGamePlayers = data.players;

        const playersList = document.getElementById("bingoPlayersList");

        // Clear existing players
        playersList.innerHTML = "";

        // Create each player's sidebar entry
        currentBingoGamePlayers.forEach(player => {

            const playerDiv = document.createElement("div");
            playerDiv.classList.add("bingo-player");

            // Store the player's ID for later
            playerDiv.dataset.userId = player._id;

            // Profile picture container
            const iconDiv = document.createElement("div");
            iconDiv.classList.add("bingo-player-icon");

            // Profile picture
            const profilePic = document.createElement("img");
            profilePic.classList.add("icon-base");
            profilePic.src = player.profilePic || "images/DefaultProfilePicture.png";
            profilePic.alt = "Player Profile Picture";

            iconDiv.appendChild(profilePic);

            // Optional profile border
            if (player.currentBorder && player.currentBorder != "null") {

                const border = document.createElement("img");
                border.classList.add("icon-border");
                border.src = "images/ShopItems/" + player.currentBorder;
                border.alt = "";

                iconDiv.appendChild(border);

            }

            // Player information
            const infoDiv = document.createElement("div");
            infoDiv.classList.add("bingo-player-info");

            // Username
            const nameDiv = document.createElement("div");
            nameDiv.classList.add("bingo-player-name");
            nameDiv.textContent = player.username;

            // Optional title
            //IF YOY WANT TO MAKE THE TITLES HAVE COLORS DO IT HERE/////////////////////////////////////////////////////////////////////////////////////
            const titleDiv = document.createElement("div");
            titleDiv.classList.add("bingo-player-title");
            titleDiv.textContent = player.currentTitle || "";

            infoDiv.appendChild(nameDiv);
            infoDiv.appendChild(titleDiv);

            // Player color
            const colorDiv = document.createElement("div");
            colorDiv.classList.add("bingo-player-color");
            colorDiv.style.backgroundColor = player.color;

            // Player score (blank for now)
            const scoreDiv = document.createElement("div");
            scoreDiv.classList.add("bingo-player-score");
            scoreDiv.textContent = "";

            // Assemble the player entry
            playerDiv.appendChild(iconDiv);
            playerDiv.appendChild(infoDiv);
            playerDiv.appendChild(colorDiv);
            playerDiv.appendChild(scoreDiv);

            playersList.appendChild(playerDiv);

        });

    } catch (error) {

        console.error("Error displaying Bingo game players:", error);

    }

}

function updateBingoPlayerScore(playerId, score) {

    const playerDiv = Array.from(document.querySelectorAll(".bingo-player"))
        .find(div => div.dataset.userId === String(playerId));

    if (playerDiv) {
        playerDiv.querySelector(".bingo-player-score").textContent = score;
    }

}

document.getElementById("deleteBingoGameBtn").addEventListener("click", () => {

    showConfirmPopup(
        "Delete Bingo Game?",
        "Are you sure you want to delete this game? This cannot be undone.",
        "Delete Game",
        async () => {

            try {

                const response = await fetch(backendString + "/deleteBingoGame/" + currentBingoGameID, {
                    method: "DELETE"
                });

                if (!response.ok) {
                    showErrorPopup("Failed to delete Bingo game.");
                    return;
                }

                console.log("Bingo game deleted successfully.");

                // Return to game selection screen
                location.reload();

            } catch (error) {

                console.error("Error deleting Bingo game:", error);
                showErrorPopup("Could not connect to the server.");

            }

        }
    );

});

function findWinner(boardArray, size){

    //01 23                 03      2
    //012 345 678           048     3
    //0123 4567 8901 2345   0505    4

    //01 23                 12      2
    //012 345 678           246     3
    //0123 4567 8901 2345   3692    4

    let currentPlayerID;

    let foundWinner = true;
    //top left to bottom right
    for(let i = 0; i < size; i++){

        if(i == 0){

            currentPlayerID = boardArray[0];

        }

        if(currentPlayerID == null || currentPlayerID != boardArray[i * (size + 1)]){

            foundWinner = false;
            break;

        }

    }

    if(foundWinner){

        return [currentPlayerID];

    }

    foundWinner = true;
    //top right to bottom left
    for(let i = 0; i < size; i++){

        if(i == 0){

            currentPlayerID = boardArray[size - 1];

        }

        if(currentPlayerID == null || currentPlayerID != boardArray[(size - 1) + i * (size - 1)]){

            foundWinner = false;
            break;

        }

    }

    if(foundWinner){

        return [currentPlayerID];

    }

    //left to right all rows
    for(let i = 0; i < size; i++){
        
        foundWinner = true;

        for(let j = 0; j < size; j++){

            let cur = (i * size) + j;

            if(j == 0){

                currentPlayerID = boardArray[cur];

            }

            if(currentPlayerID == null || currentPlayerID != boardArray[cur]){

                foundWinner = false;
                break;

            }

        }

    }

    if(foundWinner){

        return [currentPlayerID];

    }

    //top to bottom all columns
    for(let i = 0; i < size; i++){

        foundWinner = true;

        for(let j = 0; j < size; j++){

            let cur = (j * size) + i;

            if(j == 0){

                currentPlayerID = boardArray[cur];

            }

            if(currentPlayerID == null || currentPlayerID != boardArray[cur]){

                foundWinner = false;
                break;

            }

        }

    }

    if(foundWinner){

        return [currentPlayerID];

    }

}