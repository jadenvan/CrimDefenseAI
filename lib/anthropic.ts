import Anthropic from '@anthropic-ai/sdk';

export function getAnthropicClient(apiKey?: string) {
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) {
    throw new Error(
      'No Anthropic API key provided. Add your key in Settings to use AI features.'
    );
  }
  return new Anthropic({ apiKey: key });
}
