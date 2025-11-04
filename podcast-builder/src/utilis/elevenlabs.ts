const ELEVEN_LABS_API_KEY = process.env.NEXT_PUBLIC_ELEVEN_LABS_API_KEY;

if (!ELEVEN_LABS_API_KEY) {
  console.warn('ELEVEN_LABS_API_KEY not set. Audio generation will fail.');
}

export async function generateAudio(text: string): Promise<string> {
  const voiceSettings = {
    stability: 1,
    similarity_boost: 1,
    style: 0,
    use_speaker_boost: true,
  };

  const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'xi-api-key': ELEVEN_LABS_API_KEY!,
    },
    body: JSON.stringify({
      text,
      voice_settings: voiceSettings,
      model_id: 'eleven_multilingual_v2',
      output_format: 'mp3_44100_128',
    }),
  });

  if (!response.ok) {
    throw new Error(`ElevenLabs API error: ${response.status}`);
  }

  const audioBlob = await response.blob();
  return URL.createObjectURL(audioBlob);
}

export async function regenerateAudio(text: string): Promise<string> {
  return generateAudio(text); // Same as generate for now
}