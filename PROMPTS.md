# Prompts

Model: `gpt-6-luna`, Responses API, reasoning effort `none`, strict JSON schema.

- Prompt: `INSTRUCTIONS` in `server/src/extract.ts`
- Output schema: `extractionSchema` in `shared/src/extraction.ts`

The model only extracts data. It never calculates costs or recommends models.
Inferred-field marking is reported by the model and may be wrong, so users review every value.