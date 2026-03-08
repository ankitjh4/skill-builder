#!/usr/bin/env bun

const API_BASE = "https://api.atlascloud.ai/api/v1";

interface Args {
  prompt: string;
  aspectRatio: string;
  duration: number;
  cfgScale: number;
  negativePrompt: string;
  sound: boolean;
}

function parseArgs(): Args {
  const args = process.argv.slice(2);
  const result: Partial<Args> = {
    aspectRatio: "16:9",
    duration: 5,
    cfgScale: 0.5,
    negativePrompt: "",
    sound: true,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const next = args[i + 1];

    switch (arg) {
      case "--prompt":
        if (next) result.prompt = next;
        i++;
        break;
      case "--aspect-ratio":
      case "--ar":
        if (next) result.aspectRatio = next;
        i++;
        break;
      case "--duration":
      case "--seconds":
        if (next) result.duration = parseInt(next, 10);
        i++;
        break;
      case "--cfg-scale":
      case "--cfg":
        if (next) result.cfgScale = parseFloat(next);
        i++;
        break;
      case "--negative-prompt":
      case "--negative":
        if (next && !next.startsWith("--")) {
          result.negativePrompt = next;
          i++;
        }
        break;
      case "--no-sound":
        result.sound = false;
        break;
    }
  }

  if (!result.prompt) {
    console.error("Error: --prompt is required");
    console.log("Usage: bun video.ts --prompt 'Your video description' [options]");
    console.log("\nOptions:");
    console.log("  --prompt <text>       Video description (required)");
    console.log("  --aspect-ratio <ar>  16:9, 9:16, or 1:1 (default: 16:9)");
    console.log("  --duration <sec>    5 or 10 seconds (default: 5)");
    console.log("  --cfg-scale <n>     Creativity 0-1 (default: 0.5)");
    console.log("  --negative-prompt <text>  Things to avoid");
    console.log("  --no-sound           Disable sound");
    process.exit(1);
  }

  return result as Args;
}

async function generateVideo(args: Args): Promise<string> {
  const apiKey = process.env.ATLASCLOUD_API_KEY;
  if (!apiKey) {
    throw new Error("ATLASCLOUD_API_KEY not set. Add it in Settings > Advanced.");
  }

  console.log(`🎬 Generating video...`);
  console.log(`   Prompt: ${args.prompt}`);
  console.log(`   Aspect: ${args.aspectRatio}, Duration: ${args.duration}s`);

  // Step 1: Start generation
  const response = await fetch(`${API_BASE}/model/generateVideo`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "kwaivgi/kling-v3.0-pro/text-to-video",
      aspect_ratio: args.aspectRatio,
      cfg_scale: args.cfgScale,
      duration: args.duration,
      negative_prompt: args.negativePrompt || undefined,
      prompt: args.prompt,
      sound: args.sound,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API error: ${response.status} ${error}`);
  }

  const data = await response.json();
  const predictionId = data.data?.id;
  
  if (!predictionId) {
    throw new Error(`No prediction ID returned: ${JSON.stringify(data)}`);
  }

  console.log(`   Job ID: ${predictionId}`);
  console.log(`⏳ Polling for completion...`);

  // Step 2: Poll for result
  let status = "";
  let attempts = 0;
  const maxAttempts = 120; // 10 minutes max

  while (attempts < maxAttempts) {
    await new Promise((r) => setTimeout(r, 5000)); // 5 second polling
    
    const pollResponse = await fetch(
      `${API_BASE}/model/prediction/${predictionId}`,
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
        },
      }
    );

    if (!pollResponse.ok) {
      attempts++;
      continue;
    }

    const pollData = await pollResponse.json();
    status = pollData.data?.status;

    console.log(`   Status: ${status} (attempt ${attempts + 1})`);

    if (status === "completed" || status === "succeeded") {
      const outputs = pollData.data?.outputs;
      if (outputs && outputs[0]) {
        const videoUrl = outputs[0];
        console.log(`\n✅ Video generated successfully!`);
        console.log(`   URL: ${videoUrl}`);
        
        // Save to file
        await Bun.write("atlas-last-video.txt", videoUrl);
        console.log(`   Saved to: atlas-last-video.txt`);
        
        return videoUrl;
      }
      throw new Error(`No output URL in response: ${JSON.stringify(pollData)}`);
    }

    if (status === "failed") {
      const error = pollData.data?.error || "Unknown error";
      throw new Error(`Video generation failed: ${error}`);
    }

    attempts++;
  }

  throw new Error(`Timed out after ${maxAttempts * 5} seconds`);
}

async function main() {
  const args = parseArgs();
  
  try {
    await generateVideo(args);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

main();
