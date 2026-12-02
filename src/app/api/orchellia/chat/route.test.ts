import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from './route';

function makeChatRequest(messages: Array<{ role: string; content: string }>, extra?: Record<string, unknown>) {
  return new NextRequest('http://localhost/api/orchellia/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      currentRoute: '/studio',
      activeScarfId: 'florave',
      ...extra,
    }),
  });
}

describe('/api/orchellia/chat grounded data & autonomous navigation', () => {
  it('never leaks obsolete prototype scarf names across common prompts', async () => {
    const prompts = [
      'Compare all 4 launch scarves and their prices',
      'Tell me about Florave',
      'Tell me about Sylvea',
      'Tell me about Florielle',
      'Tell me about Naturea',
      'Who created Orchine Studio?',
      'Give me a full walkthrough of the website',
    ];

    for (const content of prompts) {
      const res = await POST(makeChatRequest([{ role: 'user', content }]));
      const data = await res.json();
      expect(res.status).toBe(200);
      expect(data.message).not.toMatch(/Solstice|Fern Whisper|Indigo Flora|Iron Oak/i);
    }
  });

  it('gives a thorough, accurate project explanation covering stack, WebGL physics, and Cohort 11.2', async () => {
    const res = await POST(
      makeChatRequest([{ role: 'user', content: 'Give me a thorough explanation of the Orchiné Studio project and its architecture.' }])
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.message).toContain('Cohort 11.2');
    expect(data.message).toContain('Next.js 15');
    expect(data.message).toContain('PlaneGeometry');
    expect(data.message).toContain('Floravé');
    expect(data.message).toContain('Naturéa');
    expect(data.message).not.toMatch(/2\.5×|98°C|180 minutes|14 momme/i);
  });

  it('triggers start_walkthrough tool when user asks for a full tour', async () => {
    const res = await POST(
      makeChatRequest([{ role: 'user', content: 'Please give me a full walkthrough of the website' }])
    );
    const data = await res.json();
    expect(data.toolCalls).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'start_walkthrough', arguments: { scope: 'full' } }),
      ])
    );
  });

  it('returns accurate botanical ingredients for Florave, Sylvea, Florielle, and Naturea', async () => {
    const checks: Array<{ prompt: string; expected: string[] }> = [
      {
        prompt: 'Tell me about Florave botanical components',
        expected: ['Floravé', 'Bunga Telang', 'Daun Pepaya', 'Bunga Asoka'],
      },
      {
        prompt: 'Tell me about Sylvea botanical components',
        expected: ['Sylvéa', 'Daun Pepaya', 'Daun Mangga', 'Daun Kembang Sepatu'],
      },
      {
        prompt: 'Show me Floriellé in 3D',
        expected: ['Floriellé', 'Rp95.000', 'Bunga Tapak Dara', 'Bunga Telang'],
      },
      {
        prompt: 'Tell me about Naturea botanical components',
        expected: ['Naturéa', 'Daun Mania', 'Bunga Asoka', 'Daun Jati'],
      },
    ];

    for (const c of checks) {
      const res = await POST(makeChatRequest([{ role: 'user', content: c.prompt }]));
      const data = await res.json();
      expect(res.status).toBe(200);
      for (const token of c.expected) {
        expect(data.message).toContain(token);
      }
    }
  });

  it('navigates to /about and cites authentic Cohort 11.2 team members', async () => {
    const res = await POST(
      makeChatRequest([{ role: 'user', content: 'Who are the creators in About Us?' }])
    );
    const data = await res.json();
    expect(data.message).toContain('11.2');
    expect(data.message).toContain('Alvaro Febryan Angkawijaya');
    expect(data.message).toContain('Marvell Leonard Rudyanto');
    expect(data.message).toContain('Cecilia Leticya');
    expect(data.message).toContain('Naomi Felicya Ariyandy');
    expect(data.toolCalls).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'navigate_page', arguments: { route: '/about' } }),
      ])
    );
  });

  it('explains highlighted page text directly without returning a greeting', async () => {
    const botanicalExplainRes = await POST(
      makeChatRequest(
        [{ role: 'user', content: 'Explain "Bunga Telang"' }],
        {
          currentRoute: '/studio',
          selectionContext: {
            selectedText: 'Bunga Telang',
            selectionSection: 'lookbook',
            surroundingText: 'Bunga Telang: Menghasilkan warna biru keunguan atau biru kehijauan.',
          },
        }
      )
    );
    const botanicalData = await botanicalExplainRes.json();
    expect(botanicalExplainRes.status).toBe(200);
    expect(botanicalData.message).toContain('Bunga Telang');
    expect(botanicalData.message).toContain('Clitoria ternatea');
    expect(botanicalData.message).not.toMatch(/I am ready to guide your visit/i);
    expect(botanicalData.toolCalls).toEqual([]);

    const arbitraryExplainRes = await POST(
      makeChatRequest(
        [{ role: 'user', content: 'Explain "Lightweight handmade edition"' }],
        {
          currentRoute: '/studio',
          selectionContext: {
            selectedText: 'Lightweight handmade edition',
            selectionSection: 'collection',
            surroundingText: 'Floravé — Lightweight handmade edition in Launch Editions.',
          },
        }
      )
    );
    const arbitraryData = await arbitraryExplainRes.json();
    expect(arbitraryExplainRes.status).toBe(200);
    expect(arbitraryData.message).toContain('Lightweight handmade edition');
    expect(arbitraryData.message).toContain('Cohort 11.2');
    expect(arbitraryData.message).not.toMatch(/I am ready to guide your visit/i);
    expect(arbitraryData.toolCalls).toEqual([]);
  });
});
