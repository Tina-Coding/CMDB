
let selectedScore = null;

// Aktiverar element i rating-sektionen
function activateRatingSection() {
  setupRatingIcons();
  setupReviewButton();
}

// Funktion som lägger till klickevent för alla ratingstjärnor och tomaten
function setupRatingIcons() {
  let ratingIcons = document.querySelectorAll(".ratingicon");

  for (let i = 0; i < ratingIcons.length; i++) {
    let rateIcon = ratingIcons[i];

    rateIcon.addEventListener("click", () => {
      let selectedScore = parseInt(rateIcon.dataset.score);

      if (selectedScore === -1) {
        handleTomatoClick(selectedScore); 
      } else {
        handleStarClick(selectedScore);
      }
    });
  }
}


// Funktion som hanterar när man klickar på tomaten
function handleTomatoClick(selectedScore) {
  selectedScore = document.querySelector('.ratingicon[data-score="-1"]');
  if (selectedScore.src.includes("rottentomato1.png")) {
    selectedScore.src = "./images/rottentomato.png";
  } else {
    selectedScore.src = "./images/rottentomato1.png";
  }
  resetStarImages();
}

// Funktion som hanterar när man klickar på en stjärna
function handleStarClick(selectedScore) {
  resetStarImages();

  for (let i = 1; i <= selectedScore; i++) {
    let star = document.querySelector(`.ratingicon[data-score="${i}"]`);
    if (star) {
      star.src = "./images/ratingstarfilled.png";
    }
  }

  // Gör tomaten genomskinlig när man klickar på stjärna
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

// Lägger till klickevent på betygsätt-knappen
function setupReviewButton() {
  let reviewBtn = document.getElementById("reviewBtn");
  reviewBtn.addEventListener("click", getRatingValues);
}


// Funktion som hämtar ratingvärden från gränssnittet
function getRatingValues() {
  let imdbId = document.getElementById("imdbIdInput").value;
  let title = document.getElementById("titleInput").value;
  let reviewTxt = document.getElementById("reviewInput").value;
  let statusMessage = getStatusMessage();

  const review = {
    imdb_id: imdbId,
    cmdb_score: selectedScore,
    title: title,
    content: reviewTxt,
  };

  // Validerar om det är en rating eller review
  if (imdbId && selectedScore !== null && !title && !reviewTxt) {
    postRating(imdbId, selectedScore);
    return;
  }

  if (imdbId && selectedScore && title && reviewTxt) {
    postReview(review);
  }

  // Om något saknas i ratingfälten
  if (!imdbId || !title || !reviewTxt || selectedScore === null) {
    console.warn("Fyll i alla fält och välj ett betyg");
    statusMessage.textContent="Fyll i alla fält och välj ett betyg";
    return;
  }
}

//----------------------API-ANROP----------------------------//

// Funktion som skickar recension till API
async function postReview(review) {
  let statusMessage = getStatusMessage();
  try {
    const endpoint = "/contributions/review";
    const result = await request("post", endpoint, review);
    statusMessage.textContent="Din recension är nu registrerad";
    console.log(result);
    reloadPage();
  } catch (error) {
    if (error.status === 409) {
      console.warn("Du har redan recenserat denna media");
      statusMessage.textContent="Du har redan recenserat denna media";
      

    } else {
      console.warn("Annat fel uppstod vid inskickad recension", error);
      statusMessage.textContent="Annat fel uppstod vid inskickad recension";
    }
  }
}

// Funktion som bara skickar betyg till API
async function postRating(imdbId, selectedScore) {
  let statusMessage = getStatusMessage();
  try {
    console.log(imdbId, selectedScore);
    const endpoint = "/Contributions/Rate";
    const result = await request("post", endpoint, imdbId, selectedScore);
    statusMessage.textContent="Ditt betyg är nu registrerat";
    reloadPage();
  } catch (error) {
    if (error.status === 409) {
      console.warn("Du har redan betygsatt denna media");
      statusMessage.textContent="Du har redan betygsatt denna media";
    } else {
      console.warn("Annat fel uppstod vid inskickat betyg", error);
      statusMessage.textContent="Annat fel uppstod vid inskickat betyg";
    }
  }
}

// ---------------------HJÄLPFUNKTIONER----------------------------//

// Funktion som skapar ett element med statusmeddelande till användaren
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


// Funktion som uppdaterar sidan 
//Källa: https://webdeveloper.com/community/208291-settimeout-reloads-instantly/
function reloadPage() {
  setTimeout(() => {
    location.reload();
  }, 2500);
}

activateRatingSection();

