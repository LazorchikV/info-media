CREATE TABLE "SiteSettings" (
  "id" TEXT NOT NULL DEFAULT 'default',
  "editorialName" TEXT NOT NULL DEFAULT 'Євген Інфо Медіа',
  "contactEmail" TEXT,
  "contactPhone" TEXT,
  "address" TEXT,
  "contacts" TEXT,
  "publicOfferText" TEXT,
  "adsEnabled" BOOLEAN NOT NULL DEFAULT true,
  "adSidebarTitle" TEXT NOT NULL DEFAULT 'Боковий банер',
  "adInFeedTitle" TEXT NOT NULL DEFAULT 'In-feed реклама між новинами',
  "adArticleTitle" TEXT NOT NULL DEFAULT 'In-article рекламний блок',
  "paidAdsInfo" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

INSERT INTO "SiteSettings" ("id", "editorialName", "updatedAt")
VALUES ('default', 'Євген Інфо Медіа', CURRENT_TIMESTAMP);
