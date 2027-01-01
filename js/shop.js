console.log("shop.js loaded");

const backendString = "https://stormcloud-backend.onrender.com";//"http://localhost:3000";

//components
const waitScreen = document.getElementById("waitForConnection")
const mainScreen = document.getElementById("app-container")

//hides the screen at the start
mainScreen.style.visibility = "hidden";

const currencyAmount = document.getElementById("currencyAmount");
const shopGrid = document.querySelector(".shop-grid");

let userId;

let userHam;
let userBorders;

const currentDate = new Date();

const year = currentDate.getFullYear()
const month = currentDate.getMonth(); // 0 = Jan, 11 = Dec
const day = currentDate.getDate();

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//Cosmetics

let borders = [];

if (
    (month === 11 && day >= 1) || // Dec 1 - Dec 31
    (month === 0 && day <= 5)     // Jan 1 - Jan 5
) {

    borders.push("Border_25_Christmas Wreath.png");

}

borders.push("Border_66_Darth Vader's Lightsaber.png");
borders.push("Border_2_Teacher's Desk.png");
borders.push("Border_10_Kirby Mouthful Mode.png");
borders.push("Border_96_Galactic You.png");

if (
    year === 2027 || // Any day in 2027
    (month === 11 && day >= 26)     // Dec 26 - Dec 31 of any year
) {

    //if it is Dec 26 - Dec 31 then the border will be at the front, otherwise it will not necessarily be at the front
    if(month === 11 && day >= 26){

        borders.unshift("Border_27_New Year 2027.png");

    }
    else{

        borders.push("Border_27_New Year 2027.png");

    }

}

borders.push("Border_103_Samus's Helmet.png");

//ensures the Rich Flex border is always at the front
borders.unshift("Border_785121202677_Rich Flex.png");

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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

        //removes all borders the user already has
        borders = borders.filter(item => !userBorders.includes(item));

        displayShopItems();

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

function displayShopItems(){

    for (const border of borders) {

    const parts = border.replace(".png", "").split("_");

    const cost = Number(parts[1]);
    const name = parts.slice(2).join(" ");

    const shopItem = document.createElement("div");
    shopItem.className = "shop-item";

    shopItem.innerHTML = `
        <img class="shop-image"
             src="images/ShopItems/${border}"
             alt="${name}">

        <div class="item-name">${name}</div>
        <div class="item-type">Border</div>

        <div class="item-cost">
            <img class="cost-icon"
                 src="images/GreenHam.png"
                 alt="Currency">
            <span>${Number(cost).toLocaleString()}</span>
        </div>
    `;

    shopItem.addEventListener("click", () => {

        if(userHam < cost){

            popupTitle.textContent = "Not Enough Ham";

            popupMessage.textContent =
                `${name} costs ${cost.toLocaleString()} ham.`;

            popupConfirm.style.display = "none";

            popupCancel.textContent = "OK";

            popupOverlay.style.display = "flex";

            popupCancel.onclick = () => {
                popupOverlay.style.display = "none";
            };

        }
        else{

            popupTitle.textContent = "Purchase Item";

            popupMessage.textContent =
                `Purchase ${name} for ${cost.toLocaleString()} ham?`;

            popupConfirm.style.display = "inline-block";
            popupCancel.textContent = "Cancel";

            popupOverlay.style.display = "flex";

            popupConfirm.onclick = async () => {

                popupOverlay.style.display = "none";

                try {

                    const response = await fetch(
                        backendString + "/purchaseBorder",
                        {
                            method: "POST",
                            credentials: "include",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                borderFileName: border
                            })
                        }
                    );

                    const data = await response.json();

                    if (data.success) {

                        console.log("Purchase successful");

                        // Refresh user's shop data
                        //await getShopData();

                        //currencyAmount.textContent =
                            //userHam.toLocaleString();

                        window.location.reload();

                        return true;

                    } else {

                        console.error(data.message);

                        alert(data.message);

                        return false;

                    }

                } catch (error) {

                    console.error(error);

                    return false;

                }

            };

            popupCancel.onclick = () => {
                popupOverlay.style.display = "none";
            };

        }

    });

    shopGrid.appendChild(shopItem);

}

}