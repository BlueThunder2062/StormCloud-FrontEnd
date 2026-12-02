console.log("shop.js loaded");

const backendString = "https://stormcloud-backend.onrender.com";//"http://localhost:3000";

//components
const waitScreen = document.getElementById("waitForConnection")
const mainScreen = document.getElementById("app-container")

//hides the screen at the start
mainScreen.style.visibility = "hidden";

const currencyAmount = document.getElementById("currencyAmount");

let userId;

let userHam;
let userBorders;

fetch(backendString + "/checkSession", {
    method: "POST",
    credentials: "include"   // ← sends the real session cookie automatically
})
.then(res => res.json())
.then(async data => {
    if (data.valid) {
        
        //valid data so user can stay
        //get the shop page data and display it

        //gets rid of the disclaimer and shows the main screen
        waitScreen.style.display = "none";
        mainScreen.style.visibility = "visible";

        userId = data.userId;

        await getShopData();

        //to locale string makes numbers look nice (1234 -> 1,234)
        currencyAmount.textContent = userHam.toLocaleString();

    } else {
        
        window.location.href = "index.html";

    }
})
.catch(err => {
    
    window.location.href = "index.html";

});

async function getShopData() {
    try {
        const response = await fetch(backendString + "/getShopData", {
            credentials: "include"
        });

        const data = await response.json();

        if (!data.success) {
            console.error("Failed to get shop data.");
            return null;
        }

        userHam = data.ham;
        userBorders = data.borders;

    } catch (error) {
        console.error(error);
        return null;
    }
}