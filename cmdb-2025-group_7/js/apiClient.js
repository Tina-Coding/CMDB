
// Källa: Eriks FL
const key = "mg6IqzFqL0WF7YylGB0Qg";
const baseUrl = "https://dsvkurs.miun.se/api";

// Funktion (fetch) som hämtar data från API
export async function request(method, url, body) { // Tar emot en metod, en url och en body(typ POST)
    const fullUrl = new URL(baseUrl + url);
    const result = await fetch(fullUrl, {
        method,
        headers: {
            "content-type": "application/json",
            "x-api-key" : key,
        },
        body: body == null ? undefined : JSON.stringify(body),
    });
    const data = await result.json();

    if(!result.ok) {
        const error = new Error("Kunde inte hämta data från API");
        error.status = result.status;
        error.data= data;
        throw error;
    }
    return data;
}

// Funktion (fetch) som används när man får en tom body tillbaka (vid delete)
export async function requestNoBody(method, url) {
    const fullUrl = new URL(baseUrl + url);
    const result = await fetch(fullUrl, {
        method,
        headers: {
            "content-type": "application/json",
            "x-api-key": key,
        },
    });

    let text = await result.text(); 
    let data = text ? JSON.parse(text) : null; // Kollar om det finns text i jsonsvaret

    if (!result.ok) {
        const error = new Error("Kunde inte hämta data från API");
        error.status = result.status;
        error.data = data;
        throw error;
    }

    return data;
}



