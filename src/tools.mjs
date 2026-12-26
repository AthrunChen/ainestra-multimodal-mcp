import { validateHttpsMediaUrl, validateRelativePollPath } from "./client.mjs";

export const TOOL_DEFINITIONS = [
  {
    name: "list_models",
    description:
      "List available models on your Ainestra Cloud API key (zero cost). Set scope='videos' to fetch live video capability schemas and pricing tiers, or scope='all' for GET /v1/models.",
    annotations: {
      title: "List Available Ainestra Models",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        scope: {
          type: "string",
          enum: ["all", "videos"],
          default: "all",
          description: "Model catalog scope: 'all' for GET /v1/models or 'videos' for GET /v1/videos/models capability metadata.",
        },
      },
    },
  },
  {
    name: "estimate_video_cost",
    description:
      "Zero-cost pre-flight cost estimation and parameter validation via POST /v1/videos/estimate before submitting a video render.",
    annotations: {
      title: "Estimate Video Render Cost",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["model"],
      properties: {
        model: { type: "string", minLength: 1, description: "Target video model ID (e.g. seedance-2.0-mini-720p, Veo-3.1-lite-1080P, kling-v3-pro, minimax-h3-O)." },
        duration: { type: "number", minimum: 1, maximum: 60, description: "Clip duration in seconds (e.g. 5 or 10)." },
        aspect_ratio: { type: "string", description: "Output frame aspect ratio (e.g. 16:9, 9:16, 1:1)." },
        resolution: { type: "string", description: "Optional resolution tier (e.g. 720p, 1080p)." },
      },
    },
  },
  {
    name: "generate_video",
    description:
      "Submit an async video generation job via POST /v1/videos (Seedance, Veo 3.1, Kling, Wan, MiniMax H3, MAGI-2) with automatic Idempotency-Key protection.",
    annotations: {
      title: "Generate AI Video",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["model", "prompt"],
      properties: {
        model: { type: "string", minLength: 1, description: "Video model ID (e.g. seedance-2.0-mini-720p, Veo-3.1-lite-1080P, kling-v3-pro, minimax-h3-O)." },
        prompt: { type: "string", minLength: 1, description: "Detailed scene, camera motion, lighting, and subject prompt for video generation." },
        duration: { type: "number", minimum: 1, maximum: 60, default: 5, description: "Target video duration in seconds." },
        aspect_ratio: { type: "string", default: "16:9", description: "Output aspect ratio (e.g. 16:9, 9:16, 1:1)." },
        image_url: { type: "string", description: "Optional public HTTPS image URL for image-to-video conditioning." },
        max_cost_usd: { type: "number", minimum: 0.01, maximum: 500, description: "Optional USD spending ceiling sent via X-Max-Cost header." },
        wait: { type: "boolean", default: false, description: "When true, poll the task until terminal completion or timeout_sec." },
        timeout_sec: { type: "number", minimum: 5, maximum: 900, default: 300, description: "Maximum polling wait timeout in seconds when wait=true." },
      },
    },
  },
  {
    name: "get_video_task",
    description: "Poll status and fetch final CDN MP4 URL for a video task via GET /v1/videos/{task_id}.",
    annotations: {
      title: "Get Video Task Status",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["task_id"],
      properties: {
        task_id: { type: "string", minLength: 1, description: "Video job identifier returned by generate_video." },
      },
    },
  },
  {
    name: "generate_image_async",
    description:
      "Submit an async 1K–4K/8K image generation job via POST /v1/images/generations/async (GPT Image 2.6, Seedream 5.5, Grok Imagine 2.0) with optional polling.",
    annotations: {
      title: "Generate High-Resolution Image (Async)",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["model", "prompt"],
      properties: {
        model: { type: "string", minLength: 1, default: "gpt-image-2.6-sunburst", description: "Image generation model ID (e.g. gpt-image-2.6-sunburst, gpt-image-2.6-flare, seedream-5.5, grok-imagine-2.0)." },
        prompt: { type: "string", minLength: 1, description: "Visual description prompt for the generated image." },
        size: { type: "string", default: "2048x2048", description: "Output resolution string (e.g. 1024x1024, 2048x2048, 4096x4096)." },
        response_format: {
          type: "string",
          enum: ["url", "b64_json"],
          default: "url",
          description: "Output delivery format: 'url' for hosted CDN link or 'b64_json' for base64 payload.",
        },
        max_cost_usd: { type: "number", minimum: 0.01, maximum: 500, description: "Optional USD spending ceiling sent via X-Max-Cost header." },
        wait: { type: "boolean", default: true, description: "When true, poll the async task until image output is ready." },
        timeout_sec: { type: "number", minimum: 5, maximum: 600, default: 180, description: "Maximum polling timeout in seconds when wait=true." },
      },
    },
  },
  {
    name: "generate_music",
    description:
      "Generate full songs via POST /v1/music/generations (Suno v5 / v6 / v6-mini / v6-wild) with automatic Idempotency-Key.",
    annotations: {
      title: "Generate AI Music Track",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["model", "prompt"],
      properties: {
        model: { type: "string", minLength: 1, default: "suno-v6", description: "Music model ID (e.g. suno-v6, suno-v6-wild, flowmusic-v1, minimax-music-2.6)." },
        prompt: { type: "string", minLength: 1, description: "Lyrics or musical style/mood description for track generation." },
        make_instrumental: { type: "boolean", default: false, description: "Set true to generate an instrumental track without vocals." },
        tags: { type: "string", description: "Optional comma-separated genre, tempo, and mood tags." },
        title: { type: "string", description: "Optional human-readable track title." },
        max_cost_usd: { type: "number", minimum: 0.01, maximum: 500, description: "Optional USD spending ceiling sent via X-Max-Cost header." },
        wait: { type: "boolean", default: false, description: "When true, poll the music task until completion." },
        timeout_sec: { type: "number", minimum: 5, maximum: 600, default: 240, description: "Maximum polling wait timeout in seconds when wait=true." },
      },
    },
  },
  {
    name: "music_action",
    description:
      "Execute secondary music actions via POST /v1/music/actions/{action}: cover, stems (vocal/instrumental split), extend, or upsample-tags.",
    annotations: {
      title: "Run Secondary Music Action",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["action", "payload"],
      properties: {
        action: {
          type: "string",
          enum: ["cover", "stems", "extend", "upsample-tags"],
          description: "Secondary music processing action to execute.",
        },
        payload: { type: "object", description: "Action-specific JSON body (e.g. parent_task_id, stem_mode, continue_at)." },
      },
    },
  },
  {
    name: "generate_3d",
    description:
      "Generate 3D meshes (GLB) via POST /v1/3d/generations (Tripo v3.1, HiTem3D v2.1, Trellis) from text or image URL.",
    annotations: {
      title: "Generate 3D Mesh Asset",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["model"],
      properties: {
        model: { type: "string", minLength: 1, default: "tripo-h-v3.1-text-to-3d", description: "3D generation model ID (e.g. tripo-h-v3.1-text-to-3d, tripo-p-p2-text-to-3d, hitem3d-v2-image-to-3d)." },
        prompt: { type: "string", description: "Text description of the 3D object for text-to-3D generation." },
        image_url: { type: "string", description: "Public HTTPS reference image URL for image-to-3D reconstruction." },
        max_cost_usd: { type: "number", minimum: 0.01, maximum: 500, description: "Optional USD spending ceiling sent via X-Max-Cost header." },
        wait: { type: "boolean", default: false, description: "When true, poll the 3D task until mesh URL is ready." },
        timeout_sec: { type: "number", minimum: 5, maximum: 900, default: 300, description: "Maximum polling timeout in seconds when wait=true." },
      },
    },
  },
  {
    name: "threed_action",
    description:
      "Run 3D post-processing actions via POST /v1/3d/actions/{action}: convert (GLB->OBJ/FBX), retopology, segment, or complete.",
    annotations: {
      title: "Run 3D Mesh Post-Processing Action",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["action", "payload"],
      properties: {
        action: {
          type: "string",
          enum: ["convert", "retopology", "segment", "complete"],
          description: "3D mesh post-processing operation to execute.",
        },
        payload: { type: "object", description: "Action-specific JSON body (e.g. parent_task_id, target_format, face_limit)." },
      },
    },
  },
  {
    name: "get_public_pricing",
    description:
      "Fetch live, sanitized public model pricing & official savings comparison from GET /api/v1/pricing/public (zero cost, no API key required).",
    annotations: {
      title: "Get Public Model Pricing",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        provider: {
          type: "string",
          description: "Optional case-insensitive provider filter (e.g. Anthropic, OpenAI).",
        },
      },
    },
  },
];

export function sanitizePublicPricingPayload(raw, providerFilter = "") {
  const data = raw?.data || raw || {};
  const filter = String(providerFilter || "").trim().toLowerCase();
  const models = Array.isArray(data.models) ? data.models : [];
  const safeModels = models
    .filter((m) => !filter || String(m?.provider || "").toLowerCase().includes(filter))
    .map((m) => ({
      name: m.name,
      provider: m.provider,
      platform: m.platform,
      source_usd_per_million: m.source_usd_per_million,
      official_cny_per_million: m.official_cny_per_million,
      gateway_cny_per_million: m.gateway_cny_per_million,
      savings_percent: m.savings_percent,
    }));
  return {
    currency: data.currency || "CNY",
    gateway_factor: data.gateway_factor ?? null,
    price_catalog_updated_at: data.price_catalog_updated_at || null,
    models: safeModels,
  };
}

export async function dispatchTool(client, name, args = {}) {
  switch (name) {
    case "list_models": {
      const path = args.scope === "videos" ? "/v1/videos/models" : "/v1/models";
      return client.request("GET", path);
    }
    case "estimate_video_cost": {
      const body = { model: args.model };
      if (args.duration !== undefined) body.duration = args.duration;
      if (args.aspect_ratio) body.aspect_ratio = args.aspect_ratio;
      if (args.resolution) body.resolution = args.resolution;
      return client.request("POST", "/v1/videos/estimate", { body });
    }
    case "generate_video": {
      const body = {
        model: args.model,
        prompt: args.prompt,
        duration: args.duration ?? 5,
        aspect_ratio: args.aspect_ratio || "16:9",
      };
      if (args.image_url) body.image_url = validateHttpsMediaUrl(args.image_url, "image_url");
      const submitted = await client.request("POST", "/v1/videos", {
        body,
        idempotencyPrefix: "mcp-vid",
        maxCostUsd: args.max_cost_usd,
      });
      if (args.wait && (submitted.id || submitted.task_id)) {
        const tid = submitted.id || submitted.task_id;
        return client.pollUntilDone(`/v1/videos/${encodeURIComponent(tid)}`, { timeoutSec: args.timeout_sec ?? 300 });
      }
      return submitted;
    }
    case "get_video_task": {
      return client.request("GET", `/v1/videos/${encodeURIComponent(args.task_id)}`);
    }
    case "generate_image_async": {
      const body = {
        model: args.model || "gpt-image-2.6-sunburst",
        prompt: args.prompt,
        size: args.size || "2048x2048",
        response_format: args.response_format || "url",
      };
      const submitted = await client.request("POST", "/v1/images/generations/async", {
        body,
        idempotencyPrefix: "mcp-img",
        maxCostUsd: args.max_cost_usd,
      });
      const pollPath = submitted.poll_url
        ? validateRelativePollPath(submitted.poll_url)
        : submitted.id
          ? `/v1/images/tasks/${encodeURIComponent(submitted.id)}`
          : null;
      if (args.wait !== false && pollPath) {
        return client.pollUntilDone(pollPath, { timeoutSec: args.timeout_sec ?? 180, intervalSec: 3 });
      }
      return submitted;
    }
    case "generate_music": {
      const body = {
        model: args.model || "suno-v6",
        prompt: args.prompt,
        make_instrumental: Boolean(args.make_instrumental),
      };
      if (args.tags) body.tags = args.tags;
      if (args.title) body.title = args.title;
      const submitted = await client.request("POST", "/v1/music/generations", {
        body,
        idempotencyPrefix: "mcp-mus",
        maxCostUsd: args.max_cost_usd,
      });
      if (args.wait && (submitted.id || submitted.task_id)) {
        const tid = submitted.id || submitted.task_id;
        return client.pollUntilDone(`/v1/music/tasks/${encodeURIComponent(tid)}`, { timeoutSec: args.timeout_sec ?? 240 });
      }
      return submitted;
    }
    case "music_action": {
      return client.request("POST", `/v1/music/actions/${encodeURIComponent(args.action)}`, {
        body: args.payload || {},
        idempotencyPrefix: `mcp-mus-${args.action}`,
      });
    }
    case "generate_3d": {
      const body = { model: args.model || "tripo-h-v3.1-text-to-3d" };
      if (args.prompt) body.prompt = args.prompt;
      if (args.image_url) body.image_url = validateHttpsMediaUrl(args.image_url, "image_url");
      const submitted = await client.request("POST", "/v1/3d/generations", {
        body,
        idempotencyPrefix: "mcp-3d",
        maxCostUsd: args.max_cost_usd,
      });
      if (args.wait && (submitted.id || submitted.task_id)) {
        const tid = submitted.id || submitted.task_id;
        return client.pollUntilDone(`/v1/3d/tasks/${encodeURIComponent(tid)}`, { timeoutSec: args.timeout_sec ?? 300 });
      }
      return submitted;
    }
    case "threed_action": {
      return client.request("POST", `/v1/3d/actions/${encodeURIComponent(args.action)}`, {
        body: args.payload || {},
        idempotencyPrefix: `mcp-3d-${args.action}`,
      });
    }
    case "get_public_pricing": {
      const raw = await client.request("GET", "/api/v1/pricing/public", { requireAuth: false });
      return sanitizePublicPricingPayload(raw, args.provider);
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
