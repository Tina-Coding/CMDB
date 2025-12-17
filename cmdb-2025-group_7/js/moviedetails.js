// Källa: Eriks FL
import { request, requestNoBody} from "./apiClient.js";

//-------GLOBALA VARIABLER-----//

const imdbId = new URL(location.href).searchParams.get("imdbId");
let selectedScore = null;
const baseImageUrl = "https://image.tmdb.org/t/p/w500";
let contribution = null;

// ------------- BYGGER DYNAMISKA FÄLT I HTML ------------------- // 


// Funktion som laddar in all filmdata
async function loadMovieDetails() {
  const movie = JSON.parse(localStorage.getItem("selectedMovie"));
  console.log(movie);

  // Skriver in titel
  let title = document.querySelector(".title");
  title.textContent = (movie.title || "Titel saknas");

  // Skriver in rating
  let rate = document.querySelector(".ratescore");
  if (rate < 0){
    rate.textContent = "🍅" + movie.cmdb_score.toFixed(1);
  }
  else{
    rate.textContent = "⭐" + movie.cmdb_score.toFixed(1);
  }

  // Skriver in filmomslaget
  let img = document.querySelector(".movie")
  img.src = baseImageUrl + movie.poster_path;

  // Skriver in overview
  let overview = document.querySelector(".overview")
  overview.textContent = movie.overview || "Det finns ingen beskrivning av denna media";

  // Skriver in tagline
  let tagline = document.querySelector(".tagline")
  tagline.textContent = movie.tagline || "det finns ingen tagline för denna media";

  // Skriver in första sändningsdatum eller utgivningsdatum
  let firstairdate =document.querySelector(".firstairdate")
    if (movie.media_type === "TVSeries") {
    firstairdate.textContent = "Första sändningen: " + (movie.first_air_date || "finns ej registrerat");
  } else {
    firstairdate.textContent = "Utgivningsdatum: " + (movie.release_date || "finns ej registrerat");
  }
  
  
  // Skriver in säsong om det är en tv-serie
  let seasons = document.querySelector(".seasons");
  if (movie.media_type === "TVSeries") {
    seasons.textContent = "Antal säsonger: " + (movie.seasons || "okänt");
  } else {
    seasons.textContent = "";
  }

  // Skriver in genres från array
  let genres = document.querySelector(".genres");
  genres.textContent = "Genrer: " + (movie.genres.map(genre => genre.name) || "okänt");

  // Skriver in huvudroller från array
  let topactors = document.querySelector(".topactors");
  topactors.textContent = "Huvudroller: " + (movie.top_actors.map(actor => actor.name) || "okänt");

  await getReviewsPerMedia(); 
  checkIfRatedOrReviewed(movie);
}

loadMovieDetails();



// Funktion som skriver ut betygsfält om filmen redan är betygsatt
function showMyRating(rateScore, review) {
    let aside = document.querySelector(".grid-aside");

    // Skapar fält för mitt betyg
    let myRating = document.createElement("h2");
    myRating.classList.add("rating"); 

    if (rateScore < 0) {
        myRating.textContent = " 🍅 " + rateScore.toFixed(1);
    } else {
        myRating.textContent = " ⭐ " + rateScore.toFixed(1);
    }
    aside.appendChild(myRating);

    //Skapar fält där min recension visas
    let myReview = document.createElement("p");
    myReview.classList.add("myReview");
    if (review) {
        myReview.textContent = `"${review}"`;
    } else {
        myReview.textContent = "";
    }
    aside.appendChild(myReview);

    // Skapar redigeraknapp
    let editBtn = document.createElement("button");
    editBtn.id = "editBtn";
    editBtn.className = "Btn";
    editBtn.textContent = "Redigera bidrag";
    aside.appendChild(editBtn);

    // Skapar raderaknapp
    let deleteBtn = document.createElement("button");
    deleteBtn.id = "deleteBtn";
    deleteBtn.className = "Btn";
    deleteBtn.textContent = "Radera bidrag";
    aside.appendChild(deleteBtn);

    setupEditButton();
    setupDeleteButton();
}



// Funktion som skriver ut recensionsfält om filmen inte betygsatt
function showReviewFields() {
    let aside = document.querySelector(".grid-aside");

    // Skapar textfält
    let p = document.createElement("p");
    p.textContent = "Du har ännu inte betygsatt denna media";
    aside.appendChild(p);

    // skapar stjärnsektionen
    getRatingStars(aside);


    //Skapar inputfält för titel
    let titleInput = document.createElement("input");
    titleInput.id = "titleInput";
    titleInput.placeholder = "Skriv en titel här...";
    aside.appendChild(titleInput);

    //Skapar inputfält föt recensionstext
    let reviewInput = document.createElement("textarea");
    reviewInput.id = "reviewInput";
    reviewInput.className = "inputreview";
    reviewInput.placeholder = "Skriv din recension här...";
    aside.appendChild(reviewInput);

    // Skapar knapp för att skicka bidrag
    let reviewBtn = document.createElement("button");
    reviewBtn.id = "reviewBtn";
    reviewBtn.className = "Btn";
    reviewBtn.textContent = "Skicka bidrag";
    aside.appendChild(reviewBtn);

    setupRatingIcons();
    setupReviewButton();
}

function getRatingStars(aside){
  
    // Skapar ratingfält med tillhörande ikoner
    let article = document.createElement("article");
    article.className = "ratestars";
    let tomato = document.createElement("img");
    tomato.src = "./images/rottentomato1.png";
    tomato.alt = "rutten tomat-ikon";
    tomato.dataset.score = -1;
    tomato.className = "ratingicon";
    article.appendChild(tomato);

    let star1 = document.createElement("img");
    star1.src = "./images/ratingstarempty.png";
    star1.alt = "stjärna tom ikon";
    star1.dataset.score = 1;
    star1.className = "ratingicon";
    article.appendChild(star1);

    let star2 = document.createElement("img");
    star2.src = "./images/ratingstarempty.png";
    star2.alt = "stjärna tom ikon";
    star2.dataset.score = 2;
    star2.className = "ratingicon";
    article.appendChild(star2);

    let star3 = document.createElement("img");
    star3.src = "./images/ratingstarempty.png";
    star3.alt = "stjärna tom ikon";
    star3.dataset.score = 3;
    star3.className = "ratingicon";
    article.appendChild(star3);

    let star4 = document.createElement("img");
    star4.src = "./images/ratingstarempty.png";
    star4.alt = "stjärna tom ikon";
    star4.dataset.score = 4;
    star4.className = "ratingicon";
    article.appendChild(star4);

    let star5 = document.createElement("img");
    star5.src = "./images/ratingstarempty.png";
    star5.alt = "stjärna tom ikon";
    star5.dataset.score = 5;
    star5.className = "ratingicon";
    article.appendChild(star5);

    aside.appendChild(article);

    return article;
}


// Funktion som visar fält när man klickat på redigera-knappen
async function showEditFields() {
    let aside = document.querySelector(".grid-aside");
    aside.innerHTML = "";
    
    if (!contribution == null) {
        showReviewFields();
        return;
    }
    else{

        // Skapar ratingfält med tillhörande ikoner
        getRatingStars(aside);  

        // Skapar inputfält för titel
        const titleInput = document.createElement("input");
        titleInput.id = "titleInput";
        titleInput.value = contribution.title || "";
        aside.appendChild(titleInput);

        // Skapar fält för recensionstext
        const reviewInput = document.createElement("textarea");
        reviewInput.id = "reviewInput";
        reviewInput.className = "inputreview";
        reviewInput.value = contribution.content || "";
        aside.appendChild(reviewInput);

        // Skapar spara-knapp
        const saveBtn = document.createElement("button");
        saveBtn.id = "saveBtn";
        saveBtn.className = "Btn";
        saveBtn.textContent = "Spara";
        aside.appendChild(saveBtn);

        // Skapar fält med statusmeddelande
        // Skapar fält med statusmeddelande till användaren 
        let statusMessage = getStatusMessage();
        statusMessage.textContent = "";
        }
    
      setupRatingIcons();
      setupSaveButton();
}







// ----------HANTERING AV STJÄRNOR OCH TOMATER----------//


// Lägger till alla klickevents för ratingstjärnor och tomaten
function setupRatingIcons() {
  let ratingIcons = document.querySelectorAll(".ratingicon");
  for (let i = 0; i < ratingIcons.length; i++) {
    let rateIcon = ratingIcons[i];
    rateIcon.addEventListener("click", () => handleRatingClick(rateIcon));
  }
}

// Hantera klick på en ratingikon
function handleRatingClick(rateIcon) {
  selectedScore = parseInt(rateIcon.dataset.score);

  if (selectedScore === -1) {
    handleTomatoClick();
  } else {
    handleStarClick();
  }
}

// Funktion som hanterar när man klickar på tomaten
function handleTomatoClick() {
  let tomato = document.querySelector('.ratingicon[data-score="-1"]');
  if (tomato.src.includes("rottentomato1.png")) {
    tomato.src = "./images/rottentomato.png";
  } else {
    tomato.src = "./images/rottentomato1.png";
  }
  resetStarImages();
}

// Funktion som hanterar när man klickar på en stjärna
function handleStarClick() {
  resetStarImages();

  for (let i = 1; i <= selectedScore; i++) {
    let star = document.querySelector(`.ratingicon[data-score="${i}"]`);
    if (star) {
      star.src = "./images/ratingstarfilled.png";
    }
  }

  let tomato = document.querySelector('.ratingicon[data-score="-1"]');
  if (tomato) {
    tomato.src = "./images/rottentomato1.png";
  }
}

// Funktion som gör alla stjärnor genomskinliga om man klickar på tomaten
function resetStarImages() {
  let stars = document.querySelectorAll('.ratingicon[data-score]:not([data-score="-1"])');
  if (stars.length > 0) {
    for (let i = 0; i < stars.length; i++) {
      stars[i].src = "./images/ratingstarempty.png";
    }
  }
}


//----------------HJÄLPFUNKTIONER--------------------//

function getStatusMessage() {
    let statusMessage = document.getElementById("statusMessage");

    // Skapa om den inte finns
    if (!statusMessage) {
        const aside = document.querySelector(".grid-aside") || document.body;
        statusMessage = document.createElement("p");
        statusMessage.id = "statusMessage";
        aside.appendChild(statusMessage);
    }

    return statusMessage;
}

// Funktion som hämtar ratingvärden från gränssnittet
function getRatingValues() {
  let title = document.getElementById("titleInput").value;
  let reviewTxt = document.getElementById("reviewInput").value;
  let statusMessage = getStatusMessage();

  const review = {
    imdb_id: imdbId,
    cmdb_score: selectedScore,
    title: title,
    content: reviewTxt,
  };

  if (selectedScore !== null && !title && !reviewTxt) {
    postRating(selectedScore);
    return;
  }

  if (selectedScore && title && reviewTxt) {
    postReview(review);
  }

  if (!title || !reviewTxt || selectedScore === null) {
    console.warn("Fyll i alla fält och välj ett betyg");
    statusMessage.textContent = "Fyll i alla fält och välj ett betyg";
    return;
  }
}


//Källa: https://webdeveloper.com/community/208291-settimeout-reloads-instantly/
// Funktion som laddar om sida med en delay
function reloadPage() {
  setTimeout(() => {
    location.reload();
  }, 2500);
}





// ----------------KNAPPEVENTS --------------------//



// Lägger till klickevent på betygsätt-knappen
function setupReviewButton() {
  let reviewBtn = document.getElementById("reviewBtn");
  if (!reviewBtn){
    return
  } 
  else{
    reviewBtn.addEventListener("click", getRatingValues);
  }
  
}

// Lägger till klickevent på redigera-knappen
function setupEditButton() {
  const editBtn = document.getElementById("editBtn");
  if (!editBtn){
    return;
  } 
  else{
      editBtn.addEventListener("click", showEditFields); 

  }

}

// Lägger till klickevent på radera-knappen
function setupDeleteButton() {
  let deleteBtn = document.getElementById("deleteBtn");
  if (deleteBtn){
    deleteBtn.addEventListener("click", deleteRating);
  } 
  else{
    return;
  }
}



// Lägger till klickevent på spara-knappen
function setupSaveButton() {
    let saveBtn = document.getElementById("saveBtn");
    if (saveBtn){
      saveBtn.addEventListener("click", saveRating);
    } 
    else{
      return
    }

}



//-------------------API-ANROP----------------------//


// Funktion som kollar om filmen redan är recenserad
async function checkIfRatedOrReviewed(movie) {
    try {
        const endpoint = "/contributions/my";
        const result = await request("get", endpoint);
        const reviews = result.value;

        contribution = reviews.find(c => c.imdb_id === movie.imdb_id);
        let rateScore = contribution.cmdb_score;
        let review = contribution.content;

        if (contribution == null) {
            showReviewFields();
            return;
        }
        else{
          showMyRating(rateScore, review);

        }

    } catch (error) {
        console.warn("Fel vid hämtning av ratingdata för denna media:", error);
        showReviewFields();
    }
}



// Funktion som anropas när man klickar på sparaknappen efter att ha redigerat
async function saveRating() {
  let title = document.getElementById("titleInput").value;
  let reviewTxt = document.getElementById("reviewInput").value;
  let statusMessage = getStatusMessage();

  if (selectedScore === null || !title || !reviewTxt) {
      console.warn("Fyll i alla fält och välj ett betyg");
      statusMessage.textContent = "Fyll i alla fält och välj ett betyg";
      return;
  }

  const ratingUpdate = {
      cmdbscore: selectedScore,
      title: title,
      content: reviewTxt
  };

  try {
      const endpoint = `/contributions/${imdbId}`;
      await request("put", endpoint, ratingUpdate);
      statusMessage.textContent = "Din recension är uppdaterad. Sidan laddas om.. ";
      reloadPage();

  } catch (error) {
      console.warn("Fel vid redigering", error);
      statusMessage.textContent = "Något gick fel vi redigeringen, vänligen försök igen";
  }
 
}




// Funktion som skickar recension till API
async function postReview(review) {
  let statusMessage = getStatusMessage();
  try {
    const endpoint = "/contributions/review";
    await request("post", endpoint, review);
    statusMessage.textContent = "Din recension är nu registrerad. Sidan laddas om.. ";
    reloadPage();
  } catch (error) {
    if (error.status === 409) {
      console.warn("Du har redan recenserat denna media");
      statusMessage.textContent = "Du har redan recenserat denna media";
    } else {
      console.warn("Annat fel uppstod vid inskickad recension", error);
      statusMessage.textContent = "Annat fel uppstod vid inskickad recension, väligen försök på nytt.";
    }
  }
}

// Funktion som skickar betyg till API
async function postRating(selectedScore) {
  let statusMessage = getStatusMessage();
  try {
    const endpoint = `/Contributions/Rate/${imdbId}/${selectedScore}`;
    await request("post", endpoint);
    statusMessage.textContent = "Ditt betyg är nu registrerat. Sidan laddas om...";
    reloadPage();

  } catch (error) {
    if (error.status === 409) {
      console.warn("Du har redan betygsatt denna media");
      statusMessage.textContent = "Du har redan betygsatt denna media";
    } else {
      console.warn("Annat fel uppstod vid inskickat betyg", error);
      statusMessage.textContent = "Annat fel uppstod vid inskickat betyg, väligen försök på nytt";
    }
  }
}

// Funktion som raderar bidrag till API
async function deleteRating() {
  let statusMessage = getStatusMessage();
  try {
    const endpoint = `/contributions/${imdbId}`;
    await requestNoBody("delete", endpoint);
    statusMessage.textContent = "Media är nu raderad, sidan laddas om...";
    reloadPage();
  } 
  catch (error) {
      console.warn("Media är nu raderad", error);
      statusMessage.textContent = "Annat fel uppstod vid radering av bidrag, väligen försök på nytt";
  }
}


// Funktion som hämtar alla recensioner för en media från API 
async function getReviewsPerMedia() {
    let reviews = document.querySelector(".reviews");

    try {
        const endpoint = `/media/${imdbId}`;
        const result = await request("get", endpoint);
        

        if (result.reviews && result.reviews.length > 0) {
            reviews.innerHTML = "";

            for (let i = 0; i < result.reviews.length; i++) {
                let review = document.createElement("p");
                review.textContent = '"' + result.reviews[i].content + '"';
                reviews.appendChild(review);

            }
        } else {
            reviews.textContent = "Finns inga recensioner ännu";
        }
    } catch (error) {
        console.warn("Kunde inte hämta recensioner för media:", error);
    }
}








