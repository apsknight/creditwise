import { Context, APIGatewayProxyResult, APIGatewayEvent } from 'aws-lambda';

const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://main.d2muqoiup63lju.amplifyapp.com',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
};

export const handler = async (event: APIGatewayEvent, context: Context): Promise<APIGatewayProxyResult> => {
  // Handle pre-flight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: '',
    };
  }

  const { spend, cards } = JSON.parse(event.body || '{}');

  if (!spend || !cards || cards.length === 0) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Please provide spend information and at least one credit card.' }),
    };
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (!GEMINI_API_KEY) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Gemini API key is not configured.' }),
    };
  }

  const prompt = `
    As a credit card rewards expert, your task is to identify the best credit card for a given purchase.
    You will be provided with a list of credit cards and a description of the spend.
    You must use a web search to get the most up-to-date rewards information for each of the specified cards.
    Your response should be a clear recommendation of which card to use and a brief explanation of why it's the best choice compared to the other cards.

    Spend: "${spend}"
    Credit Cards: ${cards.join(", ")}
  `;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt,
          }],
        }],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('Gemini API error:', errorBody);
      return {
        statusCode: response.status,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Failed to get recommendation from Gemini API.' }),
      };
    }

    const data = await response.json();
    const recommendation = data.candidates[0].content.parts[0].text;

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ recommendation }),
    };
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'An internal error occurred.' }),
    };
  }
};
