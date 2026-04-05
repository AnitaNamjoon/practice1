import { google, type GoogleLanguageModelOptions } from '@ai-sdk/google';
import { generateText } from 'ai';

export async function POST(req: Request) {
  const { text: feedback } = await req.json();

  if (!feedback) {
    return Response.json({ error: 'Feedback text is required' }, { status: 400 });
  }

  const analysisPrompt = `Analyze the following conversation transcript. Return ONLY a valid JSON object with no additional text.

1. Divide the conversation into logical segments.
2. Identify the speakers based on their roles, topics, or themes. If roles are unclear, default to 'Speaker A', 'Speaker B', etc.
3. Assign a sentiment (positive, neutral, negative) to each segment.
4. Calculate summary metrics including customer satisfaction score and issue resolution status.

Required JSON structure:
{
  "segments": [
    {
      "speaker": "Customer | Sales Agent | Support Agent | Speaker A | etc",
      "text": "The exact text of the segment",
      "sentiment": "positive" | "neutral" | "negative"
    }
  ],
  "summaryMetrics": {
    "customerSatisfaction": number (0-100),
    "issueResolution": "resolved" | "unresolved" | "partial",
    "keyThemes": [ "theme1", "theme2" ],
    "summary": "2-3 sentence overall summary"
  }
}

Conversation transcript:
"${feedback}"`;

  try {
    const result = await generateText({
      // We use gemini-2.5-flash as indicated in the updated SDK docs
      model: google('gemini-2.5-flash'),
      prompt: analysisPrompt,
      temperature: 0.3,
      providerOptions: {
        google: {
          // Disable structured outputs as recommended for manual JSON prompt setups
          structuredOutputs: false,
        } satisfies GoogleLanguageModelOptions,
      },
    });

    const cleanedText = result.text.replace(/```json|```/g, '').trim();
    const analysis = JSON.parse(cleanedText);

    return Response.json(analysis);
  } catch (error) {
    console.error("AI Error:", error);
    return Response.json({
      error: 'Failed to analyze feedback',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}