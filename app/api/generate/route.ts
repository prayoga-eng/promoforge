import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

type PromoRequest = {
  businessName: string;
  businessCategory: string;
  productOrService: string;
  targetCustomers: string;
  promotionalOffer: string;
  contactNumber: string;
  tone: string;
  language: 'English' | 'Indonesian';
};

type PromoResult = {
  posterHeadline: string;
  shortPromotionalCopy: string;
  socialMediaCaption: string;
  whatsappPromotionalMessage: string;
  callToAction: string;
  visualDesignBrief: string;
};

const fields: Array<keyof PromoRequest> = [
  'businessName',
  'businessCategory',
  'productOrService',
  'targetCustomers',
  'promotionalOffer',
  'contactNumber',
  'tone',
  'language',
];

function clean(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function validate(body: Record<string, unknown>): PromoRequest {
  const data = Object.fromEntries(fields.map((field) => [field, clean(body[field])])) as PromoRequest;
  const missing = fields.filter((field) => !data[field]);

  if (missing.length > 0) {
    throw new Error(`Please complete: ${missing.join(', ')}.`);
  }

  if (!['English', 'Indonesian'].includes(data.language)) {
    throw new Error('Output language must be English or Indonesian.');
  }

  if (fields.some((field) => data[field].length > 500)) {
    throw new Error('Each field must be 500 characters or fewer.');
  }

  return data;
}

function fallbackJson(data: PromoRequest): PromoResult {
  const indonesian = data.language === 'Indonesian';

  return {
    posterHeadline: indonesian
      ? `${data.businessName}: ${data.promotionalOffer}`
      : `${data.businessName}: ${data.promotionalOffer}`,
    shortPromotionalCopy: indonesian
      ? `${data.productOrService} dari ${data.businessName} membantu ${data.targetCustomers} mendapatkan solusi ${data.businessCategory.toLowerCase()} dengan penawaran ${data.promotionalOffer}.`
      : `${data.productOrService} from ${data.businessName} helps ${data.targetCustomers} enjoy a better ${data.businessCategory.toLowerCase()} experience with ${data.promotionalOffer}.`,
    socialMediaCaption: indonesian
      ? `Saatnya coba ${data.productOrService}! ${data.promotionalOffer} khusus untuk ${data.targetCustomers}. Hubungi ${data.contactNumber} hari ini. #PromoLokal #${data.businessCategory.replace(/\s+/g, '')}`
      : `Ready for ${data.productOrService}? ${data.promotionalOffer} for ${data.targetCustomers}. Contact ${data.contactNumber} today. #LocalBusiness #${data.businessCategory.replace(/\s+/g, '')}`,
    whatsappPromotionalMessage: indonesian
      ? `Halo! ${data.businessName} punya promo ${data.promotionalOffer} untuk ${data.productOrService}. Cocok untuk ${data.targetCustomers}. Chat ${data.contactNumber} untuk pesan sekarang.`
      : `Hi! ${data.businessName} is offering ${data.promotionalOffer} on ${data.productOrService}. Perfect for ${data.targetCustomers}. Message ${data.contactNumber} to order now.`,
    callToAction: indonesian ? `Chat ${data.contactNumber} dan klaim promo sekarang` : `Message ${data.contactNumber} and claim the offer today`,
    visualDesignBrief: indonesian
      ? `Desain mobile-first modern dengan judul besar, warna cerah namun profesional, foto produk orisinal, ikon sederhana, ruang kosong lega, dan tombol kontak yang jelas. Hindari merek dagang, gambar berhak cipta, dan musik berhak cipta.`
      : `Create a modern mobile-first layout with a bold headline, bright professional colors, original product photography, simple icons, generous spacing, and a clear contact button. Avoid trademarks, copyrighted images, and copyrighted music.`,
  };
}

export async function POST(request: Request) {
  try {
    const data = validate(await request.json());
    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL || 'gpt-5.6';

    if (!apiKey) {
      return NextResponse.json({ result: fallbackJson(data), warning: 'OPENAI_API_KEY is not set. Returned a local sample so the MVP remains usable.' });
    }

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        input: [
          {
            role: 'system',
            content: 'You create original, non-infringing promotional content for small businesses. Return only valid JSON with the requested keys. Do not include copyrighted images, third-party trademarks, copyrighted music, or claims that cannot be supported by the supplied business details.',
          },
          {
            role: 'user',
            content: `Generate promotional assets in ${data.language}. Tone: ${data.tone}. Business: ${JSON.stringify(data)}. JSON keys: posterHeadline, shortPromotionalCopy, socialMediaCaption, whatsappPromotionalMessage, callToAction, visualDesignBrief.`,
          },
        ],
        text: {
          format: {
            type: 'json_schema',
            name: 'promo_result',
            strict: true,
            schema: {
              type: 'object',
              additionalProperties: false,
              properties: {
                posterHeadline: { type: 'string' },
                shortPromotionalCopy: { type: 'string' },
                socialMediaCaption: { type: 'string' },
                whatsappPromotionalMessage: { type: 'string' },
                callToAction: { type: 'string' },
                visualDesignBrief: { type: 'string' },
              },
              required: ['posterHeadline', 'shortPromotionalCopy', 'socialMediaCaption', 'whatsappPromotionalMessage', 'callToAction', 'visualDesignBrief'],
            },
          },
        },
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`OpenAI request failed: ${detail}`);
    }

    const json = await response.json();
    const text = json.output_text ?? json.output?.flatMap((item: { content?: Array<{ text?: string }> }) => item.content ?? []).map((item: { text?: string }) => item.text).join('');

    return NextResponse.json({ result: JSON.parse(text) as PromoResult });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Something went wrong.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
