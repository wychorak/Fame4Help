import http from "node:http";
import { randomUUID } from "node:crypto";

const port = Number(process.env.PREVIEW_API_PORT ?? 3000);
const demoPassword = "Fame4HelpDemo123!";

const users = new Map([
  [
    "brand@fame4help.com",
    {
      id: "preview-brand",
      email: "brand@fame4help.com",
      password: demoPassword,
      accountType: "NEED_CREATOR",
      profile: {
        username: "famebrand",
        bio: "Startup team launching premium products with creator-first campaigns.",
        followerCount: 0,
        reachRankKey: "r0_1k",
        categories: ["Technology", "Startup"],
        mainPlatform: null
      }
    }
  ],
  [
    "creator@fame4help.com",
    {
      id: "preview-creator",
      email: "creator@fame4help.com",
      password: demoPassword,
      accountType: "PUBLIC_FIGURE",
      profile: {
        username: "lena.creator",
        bio: "Lifestyle and tech creator focused on clean, high-trust launches.",
        followerCount: 68000,
        reachRankKey: "r30k_75k",
        categories: ["Technology", "Travel"],
        mainPlatform: "INSTAGRAM"
      }
    }
  ]
]);

const campaigns = [
  {
    id: "preview-campaign-1",
    title: "Launch a clean tech gadget",
    description: "Looking for creators to promote a minimal desk accessory for founders.",
    categories: ["Technology", "Startup"],
    requirements: ["1 reel", "3 story frames", "Usage rights for 30 days"],
    isPaid: true,
    isBarter: false,
    budgetMin: 500,
    budgetMax: 2000,
    requiredFollowerMin: 10000,
    requiredRankKey: "r10k_30k",
    requiredPlatforms: ["INSTAGRAM", "TIKTOK"],
    viewCount: 128,
    _count: { applications: 2, savedBy: 18, conversations: 1 }
  },
  {
    id: "preview-campaign-2",
    title: "Luxury skincare creator drop",
    description: "Premium UGC and short reels for a European beauty launch.",
    categories: ["Beauty", "Fashion"],
    requirements: ["UGC video", "Before/after story set"],
    isPaid: true,
    isBarter: true,
    budgetMin: 300,
    budgetMax: 1200,
    requiredFollowerMin: 25000,
    requiredRankKey: "r10k_30k",
    requiredPlatforms: ["INSTAGRAM"],
    viewCount: 84,
    _count: { applications: 4, savedBy: 11, conversations: 0 }
  }
];

const conversations = [
  {
    id: "preview-conversation-1",
    participants: [{ folder: "MAIN", user: { profile: { username: "lena.creator" } } }],
    messages: [{ id: "preview-message-1", body: "Can we do 2 reels and 3 stories?", senderId: "preview-creator", createdAt: new Date().toISOString() }]
  }
];

const applicants = [
  {
    id: "preview-application-1",
    campaignId: "preview-campaign-1",
    pitch: "I can make a clean founder-desk reel with strong product storytelling.",
    proposedRate: 1400,
    deliverables: ["1 reel", "3 story frames"],
    status: "PENDING",
    match: {
      percentage: 100,
      missingRequirements: [],
      matchingCategories: ["Technology"],
      matchingPlatforms: ["INSTAGRAM"]
    },
    applicant: {
      id: "preview-creator",
      profile: {
        username: "lena.creator",
        bio: "Lifestyle and tech creator focused on clean, high-trust launches.",
        followerCount: 68000,
        reachRankKey: "r30k_75k",
        categories: ["Technology", "Travel"],
        mainPlatform: "INSTAGRAM"
      }
    }
  },
  {
    id: "preview-application-2",
    campaignId: "preview-campaign-1",
    pitch: "Strong gaming and tech audience with high save rate.",
    proposedRate: 900,
    deliverables: ["1 TikTok", "2 story frames"],
    status: "PENDING",
    match: {
      percentage: 78,
      missingRequirements: ["Usage rights for 30 days"],
      matchingCategories: ["Technology"],
      matchingPlatforms: ["TIKTOK"]
    },
    applicant: {
      id: "preview-creator-2",
      profile: {
        username: "nova.play",
        bio: "Gaming creator testing useful tech products live.",
        followerCount: 42000,
        reachRankKey: "r30k_75k",
        categories: ["Gaming", "Technology"],
        mainPlatform: "TIKTOK"
      }
    }
  }
];

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
  if (!url.pathname.startsWith("/v1")) {
    return send(response, 404, { message: "Not found" });
  }

  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  try {
    const body = await readJson(request);
    const path = url.pathname.replace(/^\/v1/, "");

    if (request.method === "GET" && path === "/health") return send(response, 200, { ok: true, service: "fame4help-preview-api" });
    if (request.method === "POST" && path === "/auth/login") return login(response, body);
    if (request.method === "POST" && path === "/auth/register") return register(response, body);
    if (request.method === "DELETE" && path === "/auth/me") return send(response, 200, { ok: true });
    if (request.method === "GET" && path === "/profiles/me") return send(response, 200, currentUser(request).profile);
    if (request.method === "PATCH" && path === "/profiles/me") return send(response, 200, { ...currentUser(request).profile, ...body });
    if (request.method === "GET" && path === "/campaigns") return send(response, 200, campaigns);
    if (request.method === "GET" && path.match(/^\/campaigns\/[^/]+\/applications$/)) return campaignApplications(response, path);
    if (request.method === "PATCH" && path.match(/^\/campaigns\/applications\/[^/]+\/status$/)) return updateApplication(response, path, body);
    if (request.method === "GET" && path.startsWith("/campaigns/")) return campaign(response, path);
    if (request.method === "POST" && path === "/campaigns") return createCampaign(response, body);
    if (request.method === "POST" && path.endsWith("/apply")) return send(response, 201, { id: randomUUID(), status: "PENDING", ...body });
    if (request.method === "POST" && path.endsWith("/save")) return send(response, 201, { ok: true, id: randomUUID() });
    if (request.method === "GET" && path === "/conversations") return send(response, 200, conversations);
    if (request.method === "GET" && path.endsWith("/messages")) return send(response, 200, conversations[0]?.messages ?? []);
    if (request.method === "POST" && path.endsWith("/messages")) return send(response, 201, { id: randomUUID(), body: body.body, senderId: currentUser(request).id });
    if (request.method === "POST" && (path.endsWith("/mute") || path.endsWith("/block") || path === "/reports" || path === "/support/tickets")) {
      return send(response, 201, { ok: true, id: randomUUID(), ...body });
    }

    return send(response, 404, { message: "Preview endpoint not implemented", path });
  } catch (error) {
    return send(response, 500, { message: error instanceof Error ? error.message : "Preview API error" });
  }
});

server.listen(port, () => {
  console.log(`Fame4Help preview API listening on http://localhost:${port}/v1`);
});

function login(response, body) {
  const user = users.get(String(body.email ?? "").toLowerCase());
  if (!user || user.password !== body.password) return send(response, 401, { message: "Invalid credentials." });
  return send(response, 200, sessionFor(user));
}

function register(response, body) {
  const email = String(body.email ?? "").toLowerCase();
  const user = {
    id: `preview-${randomUUID()}`,
    email,
    password: body.password,
    accountType: body.accountType ?? "PUBLIC_FIGURE",
    profile: {
      username: email.split("@")[0] || "creator",
      bio: "",
      followerCount: 0,
      reachRankKey: "r0_1k",
      categories: [],
      mainPlatform: null
    }
  };
  users.set(email, user);
  return send(response, 201, sessionFor(user));
}

function campaign(response, path) {
  const id = path.split("/")[2];
  const item = campaigns.find((entry) => entry.id === id) ?? campaigns[0];
  return send(response, 200, {
    ...item,
    stats: {
      views: item.viewCount,
      applications: item._count.applications,
      saves: item._count.savedBy,
      conversations: item._count.conversations,
      applyRate: item._count.applications / item.viewCount
    }
  });
}

function campaignApplications(response, path) {
  const id = path.split("/")[2];
  return send(
    response,
    200,
    applicants.filter((applicant) => applicant.campaignId === id)
  );
}

function updateApplication(response, path, body) {
  const id = path.split("/")[3];
  const application = applicants.find((entry) => entry.id === id) ?? applicants[0];
  application.status = body.status ?? application.status;
  return send(response, 200, {
    application,
    conversation: application.status === "ACCEPTED" ? { id: "preview-conversation-1" } : null
  });
}

function createCampaign(response, body) {
  const campaign = {
    id: `preview-campaign-${randomUUID()}`,
    viewCount: 0,
    _count: { applications: 0, savedBy: 0, conversations: 0 },
    ...body
  };
  campaigns.unshift(campaign);
  return send(response, 201, campaign);
}

function currentUser(request) {
  const token = request.headers.authorization?.replace("Bearer ", "");
  return [...users.values()].find((user) => token?.includes(user.id)) ?? users.get("creator@fame4help.com");
}

function sessionFor(user) {
  return {
    accessToken: `preview-token-${user.id}`,
    refreshToken: `preview-refresh-${user.id}`,
    accountType: user.accountType,
    userId: user.id
  };
}

function send(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}
