console.log("userSettings.js loaded");

const backendString = "https://stormcloud-backend.onrender.com";//"http://localhost:3000";

//components
const waitScreen = document.getElementById("waitForConnection")
const mainScreen = document.getElementById("settings-wrapper")
const txtUsername = document.getElementById("username-display")
const imgUserIcon = document.getElementById("userIcon")
const imgUserBorder = document.getElementById("userBorder");
const borderSelect = document.getElementById("border-select");
const titleSelect = document.getElementById("title-select");
const hiddenSettings = document.getElementById("hiddenSettings");
const logoutLink = document.getElementById("logoutLink");
const colorRectangle = document.getElementById("color-rectangle");

//Heartbeat that keeps the server awake as long as the user is on the website
import { startHeartbeat } from "./heartbeat.js";
startHeartbeat(backendString + "/ping");

//hides the screen at the start
mainScreen.style.visibility = "hidden";

//hides the hidden settings that aren't used yet
hiddenSettings.style.visibility = "hidden";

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

        setDefaultColors();

        getAndDisplayUserSettingsPageData();

    } else {
        
        window.location.href = "index.html";

    }
})
.catch(err => {
    
    window.location.href = "index.html";

});

//gets and displays the home page data
function getAndDisplayUserSettingsPageData(){

    fetch(backendString + "/getUserSettingsPageData", {
        method: "POST",
        credentials: "include"   // ← sends the real session cookie automatically
    })
    .then(res => res.json())
    .then(data => {

        //handle displaying data here

        txtUsername.textContent = data.username;

        colorRectangle.value = data.userColor;

        console.log(data.userColor);

        if(data.profilePic != null){

            imgUserIcon.src = data.profilePic;

        }

        const borders = data.borders;

        if(borders != null){

            const noBorderOption = document.createElement("option");
            noBorderOption.value = null;
            noBorderOption.textContent = "No Border";
            borderSelect.appendChild(noBorderOption);

            borders.forEach(border => {

                const parts = border.replace(".png", "").split("_");
                const name = parts.slice(2).join(" ");

                const option = document.createElement("option");
                option.value = border;
                option.textContent = name;
                borderSelect.appendChild(option);

            });

            const currentBorder = data.currentBorder;

            if(currentBorder != null && currentBorder != "null"){
                
                imgUserBorder.src =
                `images/ShopItems/${data.currentBorder}`;

                borderSelect.value = currentBorder;

            }

            borderSelect.addEventListener("change", async () => {

                const selectedBorder = borderSelect.value;

                try {

                    const response = await fetch(backendString + "/setCurrentBorder", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        credentials: "include",
                        body: JSON.stringify({
                            border: selectedBorder
                        })
                    });

                    const data = await response.json();

                    console.log(data);
                    
                    location.reload();

                } catch (err) {
                    console.error(err);
                }

            });

        }
        
    })
    .catch(err => {
        
        //console.log(err);
        window.location.href = "index.html";

    });

}

imgUserIcon.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) return;

    // 10 MB limit
    const maxSize = 10000000; // 10 MB in bytes

    if (file.size > maxSize) {
        alert("Image is too large. Maximum size is " + (maxSize / 1000000) + " MB.");
        return;
    }

    const base64 = await toBase64(file);

    await fetch(backendString + "/uploadProfilePic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
        credentials: "include"
    });

    location.reload();

});

logoutLink.addEventListener("click", async () => {

    fetch(backendString + "/logout", {
        method: "POST",
        credentials: "include"
    })
    .then(() => {
        window.location.href = "index.html";
    });
    
})

function toBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file); // produces "data:image/png;base64,AAAA..."
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
    });
}

//Runs when the user picks a new color
colorRectangle.addEventListener("change", async () => {

    const userColor = colorRectangle.value;

    try {
        const response = await fetch(backendString + "/uploadUserColor", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({ userColor })
        });

        if (!response.ok) {
            console.error("Failed to save user color");
            return;
        }

        console.log("User color saved successfully!");

    } catch (err) {
        console.error("Error saving user color:", err);
    }

});

function setDefaultColors(){

    // Background of entire page
    document.documentElement.style.setProperty('--bg', '#524c59'); 

    // Global text color
    document.documentElement.style.setProperty('--text-color', '#bfdaec');

    // Username text color
    document.documentElement.style.setProperty('--username-color', '#bfdaec');

    // Title label color (the labels above dropdowns)
    document.documentElement.style.setProperty('--title-color', '#bfdaec');

    // Dropdown background color
    document.documentElement.style.setProperty('--dropdown-bg', '#2d2d31');

    // Dropdown border color
    document.documentElement.style.setProperty('--dropdown-border', '#524c59');

    // Accent color (hover/focus glow)
    document.documentElement.style.setProperty('--accent', '#bfdaec');

    //Sets the color of the home Link
    document.documentElement.style.setProperty('--link-color', '#bfdaec');

    //Sets the color of the home link when hovered over
    document.documentElement.style.setProperty('--link-hover-color', '#b6aa00');

}
