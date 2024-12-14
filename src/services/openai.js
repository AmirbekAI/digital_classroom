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
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a note generator. Convert the given text into important notes. It is like when tutors speak and while speaking write on a board. Whenever you detect that a new concept or topic is being introduced first return a name for that concept in the form of <div class='note-title'><h2><strong>Name of the title</strong></h2></div> and then the notes. Return ONLY a JSON array of objects, where each object has 'content' property. Example format: [{\"content\":\"First note\"},{\"content\":\"Second note\"}]"
        },
        {
          role: "user",
          content: text
        }
      ],
    });

    let content = response.choices[0].message.content;
    
    // Clean up the response if it contains markdown or extra characters
    if (content.includes('```')) {
      content = content.replace(/```json\n?|\n?```/g, '');
    }
    content = content.trim();

    const parsedNotes = JSON.parse(content);
    return parsedNotes;
  } catch (error) {
    console.error('Error generating notes:', error);
    throw error;
  }
}; 