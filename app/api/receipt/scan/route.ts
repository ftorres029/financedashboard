import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { ALLOWED_RECEIPT_MIME_TYPES, MAX_RECEIPT_SIZE_BYTES } from "@/lib/constants";
import {
  RECEIPT_PROMPT,
  receiptJsonSchema,
  validateParsedReceipt,
} from "@/lib/receipt-schema";

type ScanRequestBody = {
  image?: string;
  mimeType?: string;
};

function estimateBase64Size(base64: string): number {
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Receipt scanning is not configured. Set GEMINI_API_KEY in .env.local." },
      { status: 500 },
    );
  }

  let body: ScanRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { image, mimeType } = body;

  if (!image || typeof image !== "string") {
    return NextResponse.json({ error: "Receipt image is required." }, { status: 400 });
  }

  if (!mimeType || !ALLOWED_RECEIPT_MIME_TYPES.includes(mimeType as (typeof ALLOWED_RECEIPT_MIME_TYPES)[number])) {
    return NextResponse.json(
      { error: "Unsupported file type. Use JPEG, PNG, or WebP." },
      { status: 400 },
    );
  }

  if (estimateBase64Size(image) > MAX_RECEIPT_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Receipt image is too large. Maximum size is 4 MB." },
      { status: 400 },
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: RECEIPT_PROMPT },
            { inlineData: { mimeType, data: image } },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: receiptJsonSchema,
      },
    });

    const text = response.text;
    if (!text) {
      return NextResponse.json(
        { error: "Could not read the receipt. Try a clearer photo." },
        { status: 502 },
      );
    }

    const parsed = validateParsedReceipt(JSON.parse(text));
    return NextResponse.json({ data: parsed });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to scan receipt. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
