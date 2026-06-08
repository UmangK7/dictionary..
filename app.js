// Add event listener so pressing "Enter" on the keyboard triggers the search too
document.getElementById("wordInput").addEventListener("keyup", (event) => {
    if (event.key === "Enter") {
        lookupWord();
    }
});

async function lookupWord() {
    const word = document.getElementById("wordInput").value.trim();
    const resultWrapper = document.getElementById("resultWrapper");

    if (!word) {
        alert("Please enter a word first!");
        return;
    }

    // Show a loading state while fetching from the internet
    resultWrapper.innerHTML = `<div class="placeholder-text">🔍 Searching internet registries for "${word}"...</div>`;

    try {
        // Fetch data from the live public dictionary API
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        
        // If the word doesn't exist or error happens
        if (!response.ok) {
            throw new Error("Word not found in online databases.");
        }

        const data = await response.json();
        
        // Parse the internet data package and build out our UI representation
        renderDictionaryData(data[0]);

    } catch (error) {
        // Catch network errors or invalid words smoothly
        resultWrapper.innerHTML = `
            <div class="error-msg">
                <h3>⚠️ No Definition Found</h3>
                <p>We couldn't find matches for "${word}" on the web. Double-check spelling or try another word.</p>
            </div>
        `;
    }
}

function renderDictionaryData(wordData) {
    const resultWrapper = document.getElementById("resultWrapper");
    
    // Clear out placeholder loading text
    resultWrapper.innerHTML = "";

    // 1. Build the Word Header layout
    const phoneticText = wordData.phonetic || (wordData.phonetics && wordData.phonetics.find(p => p.text)?.text) || "";
    
    let headerHtml = `
        <div class="word-header">
            <div class="word-title">
                <h2>${wordData.word}</h2>
                <span class="phonetic">${phoneticText}</span>
            </div>
        </div>
    `;
    resultWrapper.innerHTML += headerHtml;

    // 2. Loop through Meanings (Nouns, Verbs, etc.) and extract definitions
    wordData.meanings.forEach(meaning => {
        let definitionItemsHtml = "";
        
        // Take up to 2 accurate definitions per part of speech to avoid clutter
        const limitedDefinitions = meaning.definitions.slice(0, 2);
        
        limitedDefinitions.forEach(def => {
            definitionItemsHtml += `
                <div class="definition-item">
                    <p>• ${def.definition}</p>
                    ${def.example ? `<span class="example">"Example: ${def.example}"</span>` : ""}
                </div>
            `;
        });

        let meaningBlockHtml = `
            <div class="meaning-block">
                <span class="part-of-speech">${meaning.partOfSpeech}</span>
                ${definitionItemsHtml}
            </div>
        `;
        
        resultWrapper.innerHTML += meaningBlockHtml;
    });
}