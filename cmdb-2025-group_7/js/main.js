//Källa: eriks FL
import { request } from "./apiClient.js";

const baseImageUrl = "https://image.tmdb.org/t/p/w342";


// ------------- BYGGER DYNAMISKA FÄLT I HTML ------------------- // 

// Fnktion som skapar en filmsektion
function createMovieSection(movie, rank) {

  let section = document.createElement("section");
  if (rank == 1){
    section.classList.add("movie1");
  }
  else{
    section.classList.add("movie");

  }
  // lägger till filmomslag
  let img = document.createElement("img");
  img.src = baseImageUrl + movie.poster_path;
  img.alt = movie.title;
  img.classList.add("top3moviecover");
  section.appendChild(img);

  // skapar sektion för filmdata
  let moviedata = document.createElement("section");
  moviedata.classList.add("moviedata");
  section.appendChild(moviedata);

  // Lägger in filmdata i filmdatasektionen från API
  let rankText = document.createElement("h2");
  rankText.classList.add("rating");
  rankText.textContent = "#" + rank;
  moviedata.appendChild(rankText);

  // Lägger in filmtitel från API
  let title = document.createElement("h2");
  title.classList.add("title");
  title.textContent = movie.title;
  moviedata.appendChild(title);

  // Lägger in betyg från API
  let rate = document.createElement("h2");
  rate.classList.add("ratescore");
  let score = movie.cmdb_score.toFixed(1);
  if (rate < 0){
    rate.textContent = "🍅" + score;
  }
  else{
    rate.textContent = "⭐" + score;
  }
  moviedata.appendChild(rate);

  // Skapar en betygsättknapp
  let btn = document.createElement("button");
  btn.classList.add("Btn");
  btn.textContent = "Betygsätt";
  moviedata.appendChild(btn);

  // Skapar en tagline
  let tagline = document.createElement("q");
  tagline.classList.add("tagline");
  if (movie.tagline) {
    tagline.textContent = movie.tagline;
  } else {
    tagline.style.display = "none";
  }
  moviedata.appendChild(tagline);
  
  // klickevent på varje film läggs till
  section.addEventListener("click", () => {
    localStorage.setItem("selectedMovie", JSON.stringify(movie)); //Källa: https://www.w3schools.com/jsref/prop_win_localstorage.asp
    window.open(`moviedetails.html?imdbId=${movie.imdb_id}`, "_blank"); //Källa: https://www.w3schools.com/jsref/met_win_open.asp
  });
  return section;

}

// ------------- HANTERING AV DROPDOWNMENYN ----------------//

function activateDropdown(){
  let dropdown = document.getElementById("dropdown");

  dropdown.addEventListener("change", async function() {
    let selectedValue = this.value;
    clearMediaSections();

    let top3Txt = document.querySelector(".top3Txt");
    let top10Txt = document.querySelector(".top10Txt");
    let trendingTxt = document.querySelector(".trendingTxt");

    if (selectedValue === "Filmer") {
      top3Txt.textContent = "Topp 3 filmer";
      top10Txt.textContent = "Topp 10 filmer";
      trendingTxt.textContent = "Populära filmer just nu";
      await getMediaByMovies();

    } else if (selectedValue === "Tv-serier") {
      top3Txt.textContent = "Topp 3 tv-serier";
      top10Txt.textContent = "Topp 10 tv-serier";
      trendingTxt.textContent = "Populära tv-serier just nu";
      await getMediaBySeries();

    } else if (selectedValue === "allmedia") {
      top3Txt.textContent = "Topp 3 media";
      top10Txt.textContent = "Topp 10 media";
      trendingTxt.textContent = "Populära media just nu";
      await getAllMedia();
    }
  });
}
activateDropdown();


// Hämtar media med filtret "filmer"
async function getMediaByMovies() {
  await getToplistByMovies();
  await getTrendingByMovies();
}

// Hämtar media med filtret "Tv-serier"
async function getMediaBySeries() {
  await getToplistBySeries();
  await getTrendingBySeries();
}

async function getAllMedia() {
  await getToplist();
  await getTrendingMedia();
}

function clearMediaSections() {
  let trendingSection = document.querySelector(".trending");
  let top3Section = document.querySelector(".top3");
  let top10Section = document.querySelector(".top10");

  trendingSection.innerHTML = "";
  top3Section.innerHTML = "";
  top10Section.innerHTML = "";
}



//-------------------------API-ANROP--------------------------//

// Funktion som hämtar trendande media från API
async function getTrendingMedia() {
  try {
    const endpoint = "/Toplists/trending-media";
    const parameters = {
      pageNumber: 1,
      pageSize: 10,
      offset: 0,
      minVotesForRanking: 2,
      lookbackDays: 3,
    };
    const qs = new URLSearchParams(parameters).toString();
    const result = await request("get", `${endpoint}?${qs}`);
    const trending = result.data;

    let trendingsection = document.querySelector(".trending");
    for (let i = 0; i < trending.length; i++) {
      let rank = i + 1;
      let mediaSection = createMovieSection(trending[i], rank);
      mediaSection.classList.add("trendingMedia");
      trendingsection.appendChild(mediaSection);
    }

  } catch (error) {
    console.warn("Fel vid hämtning av trendande medier:", error);
  }
}
await getTrendingMedia();


// Funktion som hämtar topplistan (topp 3 + topp 10)
async function getToplist() {
  try {
    const endpoint = "/Toplists/top-rated";
    const parameters = {
      pageNumber: 1,
      pageSize: 10,
      offset: 0,
      minVotesForRanking: 2,
    };
    const qs = new URLSearchParams(parameters).toString();
    const result = await request("get", `${endpoint}?${qs}`);
    const movies = result.data;

    // Hämtar sektionerna från main.html
    let top3section = document.querySelector(".top3");
    let top10section = document.querySelector(".top10");

    for (let rankindex = 0; rankindex < movies.length; rankindex++) {
      let movie = movies[rankindex];
      let rank = rankindex + 1;
      let movieSection = createMovieSection(movie, rank);

      // Om filmen har rank 3 eller högre läggs den i topp3-sektionen, annars i top10    
      if (rank <= 3) {
        movieSection.classList.add("movieTop3");
        top3section.appendChild(movieSection);
      } else {
        movieSection.classList.add("movieTop10");
        top10section.appendChild(movieSection);
      }
    }
  } catch (error) {
    console.warn("Fel vid hämtning av topplista:", error);
  }
}
await getToplist();




// Funktion som hämtar trendande filmer från API vid val av filmer i dropdown
async function getTrendingByMovies() {
  try {
    const endpoint = "/Toplists/trending-movies";
    const parameters = {
      pageNumber: 1,
      pageSize: 10,
      offset: 0,
      minVotesForRanking: 2,
      lookbackDays: 20,
    };
    const qs = new URLSearchParams(parameters).toString();
    const result = await request("get", `${endpoint}?${qs}`);
    const trending = result.data;

    let trendingsection = document.querySelector(".trending");
    for (let index = 0; index < trending.length; index++) {
      let media = trending[index];
      let rank = index + 1;
      let mediaSection = createMovieSection(media, rank);
      mediaSection.classList.add("trendingMedia");
      trendingsection.appendChild(mediaSection);
    }

  } catch (error) {
    console.warn("Fel vid hämtning av trendande filmer:", error);
  }
}

// Funktion som hämtar trendande serier från API vid val av tv-serier i dropdown
async function getTrendingBySeries() {
  try {
    const endpoint = "/Toplists/trending-series";
    const parameters = {
      pageNumber: 1,
      pageSize: 10,
      offset: 0,
      minVotesForRanking: 2,
      lookbackDays: 3,
    };
    const qs = new URLSearchParams(parameters).toString();
    const result = await request("get", `${endpoint}?${qs}`);
    const trending = result.data;

    let trendingsection = document.querySelector(".trending");
    for (let index = 0; index < trending.length; index++) {
      let media = trending[index];
      let rank = index + 1;
      let mediaSection = createMovieSection(media, rank);
      mediaSection.classList.add("trendingMedia");
      trendingsection.appendChild(mediaSection);
    }

  } catch (error) {
    console.warn("Fel vid hämtning av trendande serier:", error);
  }
}

// Funktion som hämtar topprankade filmer från API vid val av filmer i dropdown
async function getToplistByMovies() {
  try {
    const endpoint = "/Toplists/top-rated-movies";
    const parameters = {
      pageNumber: 1,
      pageSize: 10,
      offset: 0,
      minVotesForRanking: 3,
    };
    const qs = new URLSearchParams(parameters).toString();
    const result = await request("get", `${endpoint}?${qs}`);
    const movies = result.data;
    

    let top3section = document.querySelector(".top3");
    let top10section = document.querySelector(".top10");


    for (let rankindex = 0; rankindex < movies.length; rankindex++) {
      let movie = movies[rankindex];
      let rank = rankindex + 1;
      let movieSection = createMovieSection(movie, rank);

      if (rank <= 3) {
        movieSection.classList.add("movieTop3");
        top3section.appendChild(movieSection);
      } else {
        movieSection.classList.add("movieTop10");
        top10section.appendChild(movieSection);
      }
    }

  } catch (error) {
    console.warn("Fel vid hämtning av topprankade filmer:", error);
  }
}


// Funktion som hämtar topprankade serier från API vid val av tv-serier i dropdown
async function getToplistBySeries() {
  try {
    const endpoint = "/Toplists/top-rated-series";
    const parameters = {
      pageNumber: 1,
      pageSize: 10,
      offset: 0,
      minVotesForRanking: 2,
    };
    const qs = new URLSearchParams(parameters).toString();
    const result = await request("get", `${endpoint}?${qs}`);
    const movies = result.data;

    let top3section = document.querySelector(".top3");
    let top10section = document.querySelector(".top10");

    for (let rankindex = 0; rankindex < movies.length; rankindex++) {
      let movie = movies[rankindex];
      let rank = rankindex + 1;
      let movieSection = createMovieSection(movie, rank);

      if (rank <= 3) {
        movieSection.classList.add("movieTop3");
        top3section.appendChild(movieSection);
      } else {
        movieSection.classList.add("movieTop10");
        top10section.appendChild(movieSection);
      }
    }

  } catch (error) {
    console.warn("Fel vid hämtning av topplista:", error);
  }
}


