export const audienceStrategyJsonSchema = {
  type: 'object',
  properties: {
    segments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          jobTitles: { type: 'array', items: { type: 'string' } },
          industries: { type: 'array', items: { type: 'string' } },
          companySizes: { type: 'array', items: { type: 'string' } },
          searchKeywords: { type: 'array', items: { type: 'string' } },
          searchQueries: { type: 'array', items: { type: 'string' } },
          painPoints: { type: 'array', items: { type: 'string' } },
          researchQuestions: { type: 'array', items: { type: 'string' } },
        },
        required: [
          'name',
          'jobTitles',
          'industries',
          'companySizes',
          'searchKeywords',
          'searchQueries',
          'painPoints',
          'researchQuestions',
        ],
      },
    },
  },
  required: ['segments'],
};

export const contentIdeasJsonSchema = {
  type: 'object',
  properties: {
    ideas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          hook: { type: 'string' },
          angle: { type: 'string' },
          cta: { type: 'string' },
        },
        required: ['title', 'hook', 'angle', 'cta'],
      },
    },
  },
  required: ['ideas'],
};

export const fullPostJsonSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    body: { type: 'string' },
  },
  required: ['title', 'body'],
};

export const outreachSequenceJsonSchema = {
  type: 'object',
  properties: {
    messages: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kind: {
            type: 'string',
            enum: ['connection_note', 'opening_message', 'follow_up_1', 'follow_up_2'],
          },
          body: { type: 'string' },
        },
        required: ['kind', 'body'],
      },
    },
  },
  required: ['messages'],
};
