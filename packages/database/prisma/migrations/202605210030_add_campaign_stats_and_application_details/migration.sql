ALTER TABLE "Campaign"
ADD COLUMN "requiredFollowerMin" INTEGER,
ADD COLUMN "requiredRankKey" TEXT,
ADD COLUMN "requiredPlatforms" "MainPlatform"[] NOT NULL DEFAULT ARRAY[]::"MainPlatform"[],
ADD COLUMN "viewCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "lastViewedAt" TIMESTAMP(3);

ALTER TABLE "Application"
ADD COLUMN "proposedRate" INTEGER,
ADD COLUMN "deliverables" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE INDEX "Application_campaignId_status_createdAt_idx" ON "Application"("campaignId", "status", "createdAt");
