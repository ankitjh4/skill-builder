#!/usr/bin/env bun

const API_BASE = "https://api.atlascloud.ai/api/v1";

interface Args {
  image: string;
  prompt: string;
  endImage: string;
  aspectRatio: string;
  duration: number;
  cfgScale: number;
  negativePrompt: string;
  sound: boolean;
}

function parseArgs(): Args {
  const args = process.argv.slice(2);
  const result: Partial<Args> = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const next = args[i + 1];

    switch (arg) {
      case "--image":
        result.image = next;
        i++;
        break;
      case "--end-image":
        result.endImage = next;
        i++;
        break;
      case "--prompt":
        result.prompt = next;
        i++;
        break;
      case "--aspect-ratio":
        result.aspectRatio = next;
        i++;
        break;
      case "--duration":
        result.duration = parseInt(next);
        i++;
        break;
      case "--cfg-scale":
        result.cfgScale = parseFloat(next);
        i++;
        break;
      case "--negative-prompt":
        result.negativePrompt = next;
        i++;
        break;
      case "--no-sound":
        result.sound = false;
        break;
    }
  }

  if (!result.image) {
    console.error("Error: --image is required");
    console.error("Usage: bun image-to-video.ts --image <image_url> --prompt 'video description'");
    process.exit(1);
  }

  return {
    image: result.image,
    prompt: result.prompt || "",
    endImage: result.endImage || "",
    aspectRatio: result.aspectRatio || "16:9",
    duration: result.duration || 5,
    cfgScale: result.cfgScale ?? 0.5,
    negativePrompt: result.negativePrompt || "",
    sound: result.sound ?? false,
  };
}

async function generateVideo(args: Args) {
  const apiKey = process.env.ATLASCLOUD_API_KEY;
  if (!apiKey) {
    throw new Error("ATLASCLOUD_API_KEY not set");
  }

  console.log("🎬 Starting image-to-video generation...");
  console.log(`   Image: ${args.image}`);
  console.log(`   Prompt: ${args.prompt || "(none)"}`);

  const response = await fetch(`${API_BASE}/model/generateVideo`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "kwaivgi/kling-v3.0-std/image-to-video",
      image: args.image,
      end_image: args.endImage || undefined,
      prompt: args.prompt,
      aspect_ratio: args.aspectRatio,
      duration: args.duration,
      cfg_scale: args.cfgScale,
      negative_prompt: args.negativePrompt || undefined,
      sound: args.sound,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API error: ${response.status} - ${error}`);
  }

  const result = await response.json();
  const predictionId = result.data.id;
  console.log(`   Job ID: ${predictionId}`);

  console.log("⏳ Polling for completion...");

  const maxAttempts = 60;
  let attempts = 0;

  while (attempts < maxAttempts) {
    await new Promise((r) => setTimeout(r, 5000));

    const pollResponse = await fetch(`${API_BASE}/model/prediction/${predictionId}`, {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
      },
    });

    const pollResult = await pollResponse.json();
    const status = pollResult.data.status;

    console.log(`   Status: ${status}`);

    if (status === "completed" || status === "succeeded") {
      const videoUrl = pollResult.data.outputs[0];
      console.log(`\n✅ Video generated: ${videoUrl}`);
      
      const outputFile = "atlas-last-video.txt";
      await Bun.write(outputFile, videoUrl);
      console.log(`   Saved to: ${outputFile}`);
      
      return videoUrl;
    } else if (status === "failed") {
      throw new Error(`Generation failed: ${pollResult.data.error}`);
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
