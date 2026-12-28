export const PROMPT_DEFINITIONS = [
  {
    name: "short_drama_production_studio",
    title: "Short-Drama Storyboard to Video & BGM Studio",
    description:
      "End-to-end 4-step short-drama workflow: pre-flight video quote, keyframe image generation, image-to-video rendering, and original BGM track generation with X-Max-Cost budget safety.",
    arguments: [
      {
        name: "topic",
        description: "Story premise, scene beats, or character moment to produce.",
        required: true,
      },
      {
        name: "aspect_ratio",
        description: "Target frame aspect ratio (default: 9:16 for vertical short drama).",
        required: false,
      },
      {
        name: "max_budget_usd",
        description: "Maximum per-job USD budget cap forwarded via X-Max-Cost (default: 2.5).",
        required: false,
      },
    ],
  },
  {
    name: "ecommerce_3d_promo_studio",
    title: "E-Commerce Hero Poster, 3D GLB Mesh & Promo Video Studio",
    description:
      "Produce a complete e-commerce launch pack from one product brief: 2K studio poster, 3D GLB product mesh (with optional retopology/conversion), and animated promo clip.",
    arguments: [
      {
        name: "product",
        description: "Product name, material, color, and key selling points.",
        required: true,
      },
      {
        name: "style",
        description: "Visual art direction (default: clean luxury studio lighting).",
        required: false,
      },
      {
        name: "max_budget_usd",
        description: "Maximum per-job USD budget cap forwarded via X-Max-Cost (default: 3.0).",
        required: false,
      },
    ],
  },
  {
    name: "commercial_mv_4_modality_studio",
    title: "Commercial Music Video 4-Modality Production Studio",
    description:
      "Generate a synchronized 4-modality commercial music video kit: full song track, album keyframe visual, 1080p hero video clip, and 3D stage centerpiece mesh.",
    arguments: [
      {
        name: "concept",
        description: "Music video theme, mood, visual motif, and lyric direction.",
        required: true,
      },
      {
        name: "genre",
        description: "Musical genre and tempo tags (default: cinematic electronic pop, 120 BPM).",
        required: false,
      },
      {
        name: "max_budget_usd",
        description: "Maximum per-job USD budget cap forwarded via X-Max-Cost (default: 4.0).",
        required: false,
      },
    ],
  },
];

function parseBudget(raw, fallback) {
  if (raw === undefined || raw === null || String(raw).trim() === "") return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0 || n > 500) {
    throw new Error("max_budget_usd must be a positive number between 0.01 and 500.");
  }
  return n;
}

function requireTextArg(args, key) {
  const val = String(args?.[key] ?? "").trim();
  if (!val) {
    throw new Error(`Missing required prompt argument: ${key}`);
  }
  return val;
}

export function renderPrompt(name, args = {}) {
  if (name === "short_drama_production_studio") {
    const topic = requireTextArg(args, "topic");
    const aspectRatio = String(args?.aspect_ratio || "9:16").trim() || "9:16";
    const budget = parseBudget(args?.max_budget_usd, 2.5);
    const size = aspectRatio === "16:9" ? "1536x1024" : "1024x1536";
    return {
      description: "End-to-end Short-Drama Storyboard, Keyframe Image, Video & BGM workflow via Ainestra Cloud MCP.",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Produce a short-drama vertical production pack for: "${topic}".`,
              `Target aspect ratio: ${aspectRatio}. Maximum per-job spend cap (max_cost_usd): $${budget}.`,
              "",
              "Execute these Ainestra MCP tools in order and summarize every output URL and quoted cost:",
              `1. Call \`estimate_video_cost\` with model="seedance-2.0-mini-720p", duration=5, aspect_ratio="${aspectRatio}" (zero-cost pre-flight quote).`,
              `2. Call \`generate_image_async\` with model="gpt-image-2.6-sunburst", size="${size}", wait=true, max_cost_usd=${budget} using a cinematic keyframe prompt crafted from the topic.`,
              `3. Call \`generate_video\` with model="seedance-2.0-mini-720p", duration=5, aspect_ratio="${aspectRatio}", image_url=<keyframe URL from step 2>, max_cost_usd=${budget}, wait=true (or poll with \`get_video_task\`).`,
              `4. Call \`generate_music\` with model="suno-v6", make_instrumental=true, max_cost_usd=${budget} matching the scene pacing and emotion.`,
              "",
              "If AINESTRA_API_KEY is missing, direct the user to obtain an API key at https://ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp.",
            ].join("\n"),
          },
        },
      ],
    };
  }

  if (name === "ecommerce_3d_promo_studio") {
    const product = requireTextArg(args, "product");
    const style = String(args?.style || "clean luxury studio lighting").trim() || "clean luxury studio lighting";
    const budget = parseBudget(args?.max_budget_usd, 3.0);
    return {
      description: "E-Commerce Hero Poster, 3D GLB Asset & Product Promo Video workflow via Ainestra Cloud MCP.",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Build a complete e-commerce visual launch pack for product: "${product}".`,
              `Art direction: ${style}. Maximum per-job spend cap (max_cost_usd): $${budget}.`,
              "",
              "Execute these Ainestra MCP tools in sequence:",
              `1. Call \`generate_image_async\` with model="gpt-image-2.6-flare", size="2048x2048", wait=true, max_cost_usd=${budget} to render an isolated, high-contrast studio product hero image.`,
              `2. Call \`generate_3d\` with model="hitem3d-v2-image-to-3d", image_url=<hero image URL from step 1>, max_cost_usd=${budget}, wait=true to reconstruct a downloadable 3D GLB asset (offer \`threed_action\` action="retopology" or "convert" to FBX/OBJ if requested).`,
              `3. Call \`estimate_video_cost\` with model="Veo-3.1-lite-1080P", duration=5, aspect_ratio="16:9", then call \`generate_video\` with image_url=<hero image URL from step 1>, max_cost_usd=${budget} for a smooth 360-degree studio product reveal clip.`,
              "",
              "Return all asset URLs, task IDs, and quoted costs in a clean launch checklist.",
            ].join("\n"),
          },
        },
      ],
    };
  }

  if (name === "commercial_mv_4_modality_studio") {
    const concept = requireTextArg(args, "concept");
    const genre = String(args?.genre || "cinematic electronic pop, 120 BPM").trim() || "cinematic electronic pop, 120 BPM";
    const budget = parseBudget(args?.max_budget_usd, 4.0);
    return {
      description: "4-Modality Commercial Music Video Kit (Music + Keyframe + 1080p Video + 3D Prop) via Ainestra Cloud MCP.",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Produce a synchronized 4-modality commercial music video asset pack for concept: "${concept}".`,
              `Genre & mood tags: ${genre}. Maximum per-job spend cap (max_cost_usd): $${budget}.`,
              "",
              "Execute all 4 modalities using Ainestra MCP tools:",
              `1. Call \`generate_music\` with model="flowmusic-v1" (or "suno-v6"), tags="${genre}", max_cost_usd=${budget} for the full song; optionally follow up with \`music_action\` action="stems" to split vocals and instrumentals.`,
              `2. Call \`generate_image_async\` with model="gpt-image-2.6-flare", size="2048x2048", wait=true, max_cost_usd=${budget} for the flagship album visual & opening video frame.`,
              `3. Call \`estimate_video_cost\` with model="Veo-3.1-lite-1080P", duration=5, aspect_ratio="16:9", then call \`generate_video\` with image_url=<opening frame URL>, max_cost_usd=${budget} for the 1080p hero MV sequence.`,
              `4. Call \`generate_3d\` with model="tripo-p-p2-text-to-3d", prompt=<iconic 3D centerpiece prop from the concept>, max_cost_usd=${budget} to deliver a WebGL/Blender-ready GLB centerpiece.`,
              "",
              "Compile every returned task ID, media URL, and cost estimate into a production manifest.",
            ].join("\n"),
          },
        },
      ],
    };
  }

  throw new Error(`Unknown prompt: ${name}`);
}
