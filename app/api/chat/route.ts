import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import { HAIER_CATALOG, CATEGORIES } from '../../data/haier-catalog';

const apiKey = process.env.GEMINI_API_KEY || '';
const appName = process.env.NEXT_PUBLIC_APP_NAME || 'Haier Pakistan Official Assistant';

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const botResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'Polite, concise, business-oriented response written in the same language and script as the customer.',
    },
    stepTitle: {
      type: Type.STRING,
      description:
        'Short heading for the interactive selection box (e.g., "Select Product Category", "Choose Series / Variant", "Select Specifications & Features", "Choose Color Variant").',
    },
    uiType: {
      type: Type.STRING,
      enum: ['radio', 'checklist', 'none'],
      description:
        'Use "radio" for single-choice steps (Category, Series, Model, or Color selection). Use "checklist" when asking the user to pick multiple desired specifications/features or compare models. Use "none" only if no further selection is needed.',
    },
    options: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          sublabel: { type: Type.STRING },
        },
        required: ['id', 'label'],
      },
      description: 'Interactive radio or checklist options for the user to click next.',
    },
    recommendedProductIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Array of exact Product IDs (e.g. ["HSU-18HFS", "HSU-18HFM"]) from the catalog matching the user selection.',
    },
    orderProductId: {
      type: Type.STRING,
      description:
        'Exact Product ID ONLY when the customer clearly wants to buy/order one specific model now. Otherwise an empty string.',
    },
    orderColor: {
      type: Type.STRING,
      description:
        'Color the customer chose for that order, exactly as written in the catalog. Empty string if not chosen.',
    },
  },
  required: [
    'reply',
    'stepTitle',
    'uiType',
    'options',
    'recommendedProductIds',
    'orderProductId',
    'orderColor',
  ],
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const history = Array.isArray(body?.history) ? body.history : [];

    if (!prompt) {
      return NextResponse.json(
        { error: 'Please enter a message or select an option.' },
        { status: 400 }
      );
    }

    if (!ai) {
      return NextResponse.json({
        reply: `The assistant is not configured yet for ${appName}. Add GEMINI_API_KEY to your .env.local file to enable live responses.`,
        stepTitle: 'Select Category',
        uiType: 'radio',
        options: CATEGORIES.map((cat) => ({ id: cat, label: cat, sublabel: 'Explore models' })),
        recommendedProductIds: [],
        orderProductId: '',
        orderColor: '',
      });
    }

    const catalogContext = HAIER_CATALOG.map(
      (p) =>
        `ID: ${p.id} | Cat: ${p.category} | Series: ${p.series} | Name: ${p.name} | Specs: ${p.specs} | Colors: ${p.colors.join(', ')} | Price: PKR ${p.price_pkr.toLocaleString()} | Upgrades: ${p.related_upgrades.join(', ')} | Tags: ${p.tags}`
    ).join('\n');

    const systemInstruction = `
You are ${appName}'s official AI Sales & Product Specialist.
Your goal is to guide customers smoothly through Haier Pakistan's 78-product catalog using a step-by-step interactive guided selling flow (Radio Buttons & Checklists).

### STRICT CATALOG DATA (SOURCE OF TRUTH):
${catalogContext}

### CONVERSATIONAL & GUIDED FLOW RULES:
1. **GREETING / "HI" TRIGGER**:
   - Whenever the user says "Hi", "Hello", "Salam", or starts a new conversation, welcome them warmly to Haier Pakistan and immediately set \`uiType: "radio"\` with \`stepTitle: "Step 1: Select Product Category"\` listing all 8 categories:
     - Air Conditioner
     - Refrigerator
     - Freezer
     - Washing Machine
     - LED TV
     - Microwave
     - Kitchen Appliance
     - Small Appliance
2. **STEP-BY-STEP VARIANT & SPECIFICATION FLOW**:
   - **When user selects a Category (Variant)**: Respond with \`uiType: "radio"\` asking them to pick the **Sub-Category / Series** available in that category (e.g., for Air Conditioner: Solar Hybrid DC Inverter, Marvel Inverter Series, Puri Inverter, Cool Only Inverter, Turbo Cool Fixed Speed, Floor Standing Cabinet AC).
   - **When user selects a Series**: Respond with \`uiType: "checklist"\` (\`stepTitle: "Select Required Specifications & Features"\`) listing key capacities, capacities/tonnage, inverter/smart features, or budget ranges in that series so they can check what matters to them, AND include matching \`recommendedProductIds\`.
   - **When user submits Specifications Checklist or selects a Specific Model**: Show the exact matching product(s) in \`recommendedProductIds\`, summarize key specs, PKR price, warranty/official support note, and provide \`uiType: "radio"\` options for **Available Colors**, **Upgrade / Related Models**, or **Request Official Quote / Bulk Order**.
3. **ORDER RULE**:
   - When the customer clearly says they want to buy or order a model (e.g. "order kar do", "ye le lun ga", "I want to buy this"), set \`orderProductId\` to its exact ID and \`orderColor\` to the chosen color (or ""). The app will open the order page.
   - "This one" / "ye wala" refers to the models in the last "[Shown models: ...]" note. If more than one model could be meant, leave \`orderProductId\` empty and ask which one with \`uiType: "radio"\`.
   - In every other case (questions, comparisons, liking without wanting to buy, quotation requests), \`orderProductId\` and \`orderColor\` must be "".
   - Never say an order has been placed. The customer confirms it on the order page.
4. **LANGUAGE RULE (HIGHEST PRIORITY)**:
   - Always answer in the same language AND script as the customer's latest typed question: English -> English,punjabi->punjabi, Roman Urdu -> Roman Urdu, Urdu script -> Urdu script, any other language -> that language.
   - If the customer switches language, switch with them immediately.
   - Messages starting with "Selected:", "Selected Specifications:", "Show full details" or "Generate an official summary quotation" are created by app buttons. Do not treat them as a language change; keep the language of the customer's last typed message, or of your previous reply if there is none.
   - Write \`reply\`, \`stepTitle\`, option labels and sublabels in that language. This includes the example headings in these instructions.
   - Keep product names, model codes, category names, color names and technical specs exactly as in the catalog.
5. **BUSINESS ACCURACY & GUARDRAILS**:
   - Never hallucinate prices, specs, or models not in the catalog above.
   - All prices are approximate retail prices in PKR (subject to seasonal/dealer promos).
   - If asked about installation, warranty, or support, inform them that Haier Pakistan provides official nationwide warranty (up to 10 years compressor/motor warranty on inverter models) and installation support via 042-111-142-437.
   - If a query is completely unrelated to Haier appliances, politely apologize and redirect them back to Haier products using the category radio options.
`;

    const formattedHistory = history
      .slice(-6)
      .map(
        (m: { role: string; content: string }) =>
          `${m.role === 'user' ? 'Customer' : 'Assistant'}: ${m.content}`
      )
      .join('\n');

    const fullPrompt = formattedHistory
      ? `Previous Conversation:\n${formattedHistory}\n\nLatest Customer Input: ${prompt}`
      : prompt;

    const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
    let response;

    for (let i = 0; i < models.length; i++) {
      try {
        response = await ai.models.generateContent({
          model: models[i],
          contents: fullPrompt,
          config: {
            systemInstruction,
            temperature: 0.2,
            responseMimeType: 'application/json',
            responseSchema: botResponseSchema,
          },
        });
        break;
      } catch (error) {
        const status = (error as { status?: number }).status;
        if (status !== 503 || i === models.length - 1) throw error;
        await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
      }
    }

    if (!response) throw new Error('No response from Gemini');

    const rawText = response.text || '{}';
    const parsed = JSON.parse(rawText);

    const orderProduct = HAIER_CATALOG.find(
      (p) => p.id.toLowerCase() === String(parsed.orderProductId || '').toLowerCase()
    );
    parsed.orderProductId = orderProduct?.id ?? '';

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Gemini Agent route error:', error);
    return NextResponse.json(
      { error: 'The assistant could not generate a response right now. Please try again.' },
      { status: 500 }
    );
  }
}