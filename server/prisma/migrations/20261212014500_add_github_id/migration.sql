ALTER TABLE "User"
ADD COLUMN "githubId" TEXT;

CREATE UNIQUE INDEX "User_githubId_key" ON "User"("githubId");
