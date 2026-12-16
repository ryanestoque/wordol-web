const fs = require('fs');
const path = require('path');

// Read the existing words
const wordsPath = path.resolve(__dirname, '../words.json');
const words = require(wordsPath);

// Output file path
const definitionsPath = path.resolve(__dirname, '../word_definitions.json');

async function generateDefinitions() {
  // Check for API key
  // You can set this in your terminal before running:
  // Windows (PowerShell): $env:GEMINI_API_KEY="your_api_key_here"
  // Mac/Linux: export GEMINI_API_KEY="your_api_key_here"
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error("Error: GEMINI_API_KEY environment variable is not set.");
    console.log("Please set it before running the script.");
    process.exit(1);
  }

  // Load existing definitions if any, so we can resume if it fails
  let definitions = {};
  if (fs.existsSync(definitionsPath)) {
    definitions = require(definitionsPath);
    console.log(`Loaded ${Object.keys(definitions).length} existing definitions.`);
  }

  // Find words that don't have a definition yet
  const wordsToProcess = words.filter(word => !definitions[word]);
  
  if (wordsToProcess.length === 0) {
    console.log("All words have definitions already!");
    return;
  }

  console.log(`Need to process ${wordsToProcess.length} words...`);

  // Process in batches of 30 to avoid overwhelming the prompt/API
  const batchSize = 30;
  
  for (let i = 0; i < wordsToProcess.length; i += batchSize) {
    const batch = wordsToProcess.slice(i, i + batchSize);
    console.log(`\nProcessing batch ${Math.floor(i/batchSize) + 1} of ${Math.ceil(wordsToProcess.length/batchSize)}...`);
    
    const prompt = `You are an expert in the Bisaya (Cebuano) language. 
Please provide a very short, 1-sentence definition in English for each of the following 5-letter Bisaya words. 
If a word has multiple meanings, provide the most common one.
Respond strictly in valid JSON format where the keys are the Bisaya words and the values are the English definitions. Do not include markdown code blocks like \`\`\`json, just output the raw JSON object.

Words to define:
${batch.join(', ')}`;

    try {
      // Using Gemini 2.5 Flash
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json" // Ensures JSON output
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error! status: ${response.status}\nDetails: ${errorText}`);
      }

      const data = await response.json();
      const textOutput = data.candidates[0].content.parts[0].text;
      
      try {
        const batchDefinitions = JSON.parse(textOutput);
        
        // Merge into main definitions object
        definitions = { ...definitions, ...batchDefinitions };
        
        // Save to file after every successful batch so we don't lose progress
        fs.writeFileSync(definitionsPath, JSON.stringify(definitions, null, 2));
        console.log(`Successfully saved ${Object.keys(batchDefinitions).length} definitions from this batch.`);
        
        // Wait 2 seconds between batches to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 2000));
        
      } catch (parseError) {
        console.error("Failed to parse JSON from AI response:", textOutput);
        console.error(parseError);
      }
      
    } catch (error) {
      console.error(`Error processing batch:`, error);
      console.log("Saving current progress and stopping. You can re-run to resume.");
      break; // Stop on API error so we don't waste calls
    }
  }
  
  console.log(`\nFinished! Total definitions: ${Object.keys(definitions).length}`);
  console.log(`Definitions saved to ${definitionsPath}`);
}

generateDefinitions();
