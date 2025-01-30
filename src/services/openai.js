import OpenAI from 'openai';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
console.log('API Key available:', !!apiKey);

if (!apiKey) {
  throw new Error('OpenAI API key is not configured in environment variables');
}

const openai = new OpenAI({
  apiKey: apiKey,
  dangerouslyAllowBrowser: true
});

export const generateNotes = async (text) => {
  try {
    console.log("Generating notes for text:", text);
    
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a note generator. Convert the given text into important notes. Return ONLY a JSON array of objects, where each object has a 'content' property. Example format: [{\"content\":\"First note\"},{\"content\":\"Second note\"}]. Do not include any additional text or formatting in your response."
        },
        {
          role: "user",
          content: text
        }
      ],
    });

    let content = response.choices[0].message.content;
    
    // Clean up the response
    content = content.trim();
    
    // Remove any markdown formatting if present
    if (content.includes('```')) {
      content = content.replace(/```json\n?|\n?```/g, '');
    }

    // Log the content before parsing
    console.log("Content before parsing:", content);

    try {
      const parsedNotes = JSON.parse(content);
      console.log("Successfully parsed notes:", parsedNotes);
      return parsedNotes;
    } catch (parseError) {
      console.error("JSON Parse Error. Content:", content);
      console.error("Parse Error:", parseError);
      throw new Error(`Failed to parse JSON response: ${parseError.message}`);
    }
  } catch (error) {
    console.error('Error generating notes:', error);
    throw error;
  }
}; 