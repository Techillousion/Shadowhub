import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { integrations } from 'zitejs/integrations';
import OpenAI from 'openai';

const Lesson = z.object({
  title: z.string(),
  intro: z.string(),
  sections: z.array(z.object({ heading: z.string(), body: z.string() })),
  notes: z.array(z.string()),
  test: z.array(z.object({ q: z.string(), choices: z.array(z.string()), answer: z.number() })),
});

export default createEndpoint({
  description: 'Writes a course-style lesson with notes and a short test for a grade and course',
  authenticated: true,
  inputSchema: z.object({ grade: z.number().min(1).max(12), course: z.string().max(80), unit: z.number().min(1).max(20) }),
  outputSchema: Lesson,
  execute: async ({ input }) => {
    const { accessToken } = await integrations.get('openai');
    const ai = new OpenAI({ apiKey: accessToken });
    const r = await ai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You write clear, accurate school course lessons like a textbook chapter. No emojis. Reply only with JSON: {"title","intro","sections":[{"heading","body"}],"notes":[string],"test":[{"q","choices":[4 strings],"answer":index}]}. 3-4 sections of 2-4 short paragraphs, 5 notes, 5 test questions. Match the reading level to the grade.' },
        { role: 'user', content: `Grade ${input.grade}, course "${input.course}", unit ${input.unit} of 10. Build on earlier units in order.` },
      ],
    });
    return Lesson.parse(JSON.parse(r.choices[0].message.content || '{}'));
  },
});
