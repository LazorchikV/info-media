-- CreateEnum
CREATE TYPE "SocialResourceType" AS ENUM ('FACEBOOK', 'INSTAGRAM', 'TELEGRAM', 'LINKEDIN');

-- AlterTable
ALTER TABLE "SiteSettings"
  ADD COLUMN "autoFacebookPageId" TEXT,
  ADD COLUMN "autoInstagramBusinessAccountId" TEXT,
  ADD COLUMN "autoTelegramChannelId" TEXT,
  ADD COLUMN "autoLinkedInAuthorUrn" TEXT;

ALTER TABLE "News" ADD COLUMN "linkedinPostId" TEXT;

-- CreateTable
CREATE TABLE "SocialResource" (
  "id" TEXT NOT NULL,
  "type" "SocialResourceType" NOT NULL,
  "name" TEXT NOT NULL,
  "url" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "SocialResource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SocialResource_type_key" ON "SocialResource"("type");
