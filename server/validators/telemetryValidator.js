const { z } = require('zod');

const keyEventSchema = z.object({
  type: z.literal('key'),
  action: z.enum(['down', 'up']),
  category: z.enum(['letter', 'digit', 'backspace', 'enter', 'whitespace', 'other']),
  timestamp: z.number().int().positive()
});

const contentChangeEventSchema = z.object({
  type: z.literal('content_change'),
  timestamp: z.number().int().positive(),
  insertLength: z.number().int().nonnegative(),
  deleteLength: z.number().int().nonnegative(),
  line: z.number().int().positive(),
  isLineBoundary: z.boolean().optional()
});

const pasteEventSchema = z.object({
  type: z.literal('paste'),
  timestamp: z.number().int().positive(),
  length: z.number().int().nonnegative()
});

const visibilityEventSchema = z.object({
  type: z.literal('visibility'),
  timestamp: z.number().int().positive(),
  state: z.enum(['hidden', 'visible'])
});

const telemetryEventSchema = z.discriminatedUnion('type', [
  keyEventSchema,
  contentChangeEventSchema,
  pasteEventSchema,
  visibilityEventSchema
]);

const telemetryBatchSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  events: z.array(telemetryEventSchema),
  timestamp: z.number().optional()
});

const validateTelemetryBatch = (data) => {
  return telemetryBatchSchema.safeParse(data);
};

module.exports = {
  keyEventSchema,
  contentChangeEventSchema,
  pasteEventSchema,
  visibilityEventSchema,
  telemetryEventSchema,
  telemetryBatchSchema,
  validateTelemetryBatch
};
