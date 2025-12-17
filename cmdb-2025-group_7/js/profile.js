//Källa: eriks FL
import { request } from "./apiClient.js";

// Funktion som hämtar profilinfo från API
async function getProfileData() {
  try {
    const endpoint = "/Users/profile";
    const result = await request("get", endpoint);
    const data = result.value;

    let profileImg = document.querySelector(".logo");
    profileImg.src = data.avatar;

    let username = document.querySelector(".username");
    username.textContent = data.username || "Användare";

  } catch (error) {
    console.warn("Fel vid hämtning av profildata:", error);
  }
}

await getProfileData();