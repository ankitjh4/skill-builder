#!/usr/bin/env bun

const API_BASE = "https://api.atlascloud.ai/api/v1";

interface Args {
  images: string[];
  prompt: string;
  aspectRatio: string;
  resolution: string;
}

function parseArgs(): Args {
  const args = process.argv.slice(2);
  const result: Partial<Args> = {
    images: [],
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const next = args[i + 1];

    switch (arg) {
      case "--image":
      case "--images":
        if (next) {
          result.images = result.images || [];
          result.images.push(next);
          i++;
        }
        break;
      case "--prompt":
        result.prompt = next;
        i++;
        break;
      case "--aspect-ratio":
        result.aspectRatio = next;
        i++;
        break;
      case "--resolution":
        result.resolution = next;
        i++;
        break;
    }
  }

  if (!result.images || result.images.length === 0) {
    console.error("Error: --image is required");
    console.error("Usage: bun image-edit.ts --image <image_url> --prompt 'edit description'");
    process.exit(1);
  }

  if (!result.prompt) {
    console.error("Error: --prompt is required");
    console.error("Usage: bun image-edit.ts --image <image_url> --prompt 'edit description'");
    process.exit(1);
  }

  return {
    images: result.images,
    prompt: result.prompt,
    aspectRatio: result.aspectRatio || "16:9",
    resolution: result.resolution || "2k",
  };
}

async function editImage(args: Args) {
  const apiKey = process.env.ATLASCLOUD_API_KEY;
  if (!apiKey) {
    throw new Error("ATLASCLOUD_API_KEY not set");
  }

  console.log("🖼️ Starting image edit...");
  console.log(`   Image(s): ${args.images.join(", ")}`);
  console.log(`   Prompt: ${args.prompt}`);

  const response = await fetch(`${API_BASE}/model/generateImage`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/nano-banana-2/edit-developer",
      prompt: args.prompt,
      images: args.images,
      aspect_ratio: args.aspectRatio,
      resolution: args.resolution,
      output_format: "png",
      enable_base64_output: false,
      enable_sync_mode: false,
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
      const imageUrl = pollResult.data.outputs[0];
      console.log(`\n✅ Image edited: ${imageUrl}`);
      
      const outputFile = "atlas-last-image.txt";
      await Bun.write(outputFile, imageUrl);
      console.log(`   Saved to: ${outputFile}`);
      
      return imageUrl;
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
    await editImage(args);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

main();
