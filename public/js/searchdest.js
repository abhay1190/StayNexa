// let searchbox = document.getElementById("searchDest");
// let searchButton = document.getElementById("searchDest");
let filterButtons = document.getElementsByClassName("filter");
let listings = allListings;
for (let filterBtn of filterButtons) {
    filterBtn.addEventListener("click", () => {
        console.log(filterBtn.innerText);
        for (let listing of listings) {
            // console.log(listing.country);
            if (listing.category === filterBtn.innerText) {
                console.log(listing.category);
            }
        }
    });
}

// searchbox.addEventListener("input", () => {
//     console.log(searchbox.value);
// });

// searchDest.addEventListener("keypress", (event) => {
//     console.log(searchbox.value);
// });

// function searchDest(event) {
//     event.preventDefault(); // Prevent the default form submission
//     console.log(searchbox.value);
// }
