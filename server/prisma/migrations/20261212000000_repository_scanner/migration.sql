ALTER TABLE "User"
ADD COLUMN IF NOT EXISTS "isEmailVerified" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "GitHubInstallation" (
    "id" TEXT NOT NULL,
    "installationId" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "accountLogin" TEXT NOT NULL,
    "accountType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GitHubInstallation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GitHubInstallState" (
    "stateHash" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GitHubInstallState_pkey" PRIMARY KEY ("stateHash")
);

CREATE TABLE "Repository" (
    "id" TEXT NOT NULL,
    "githubRepositoryId" TEXT NOT NULL,
    "installationId" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "ownerLogin" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "htmlUrl" TEXT NOT NULL,
    "isPrivate" BOOLEAN NOT NULL,
    "defaultBranch" TEXT NOT NULL,
    "language" TEXT,
    "githubUpdatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Repository_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RepositoryScan" (
    "id" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'completed',
    "scannerVersion" TEXT NOT NULL,
    "result" JSONB NOT NULL,
    "scannedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RepositoryScan_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "GitHubInstallation_installationId_key" ON "GitHubInstallation"("installationId");
CREATE INDEX "GitHubInstallation_userId_idx" ON "GitHubInstallation"("userId");
CREATE UNIQUE INDEX "GitHubInstallation_installationId_userId_key" ON "GitHubInstallation"("installationId", "userId");
CREATE INDEX "GitHubInstallState_expiresAt_idx" ON "GitHubInstallState"("expiresAt");
CREATE UNIQUE INDEX "Repository_installationId_githubRepositoryId_key" ON "Repository"("installationId", "githubRepositoryId");
CREATE INDEX "Repository_userId_idx" ON "Repository"("userId");
CREATE INDEX "RepositoryScan_repositoryId_scannedAt_idx" ON "RepositoryScan"("repositoryId", "scannedAt");

ALTER TABLE "GitHubInstallation"
ADD CONSTRAINT "GitHubInstallation_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "GitHubInstallState"
ADD CONSTRAINT "GitHubInstallState_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Repository"
ADD CONSTRAINT "Repository_installationId_userId_fkey"
FOREIGN KEY ("installationId", "userId") REFERENCES "GitHubInstallation"("installationId", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RepositoryScan"
ADD CONSTRAINT "RepositoryScan_repositoryId_fkey"
FOREIGN KEY ("repositoryId") REFERENCES "Repository"("id") ON DELETE CASCADE ON UPDATE CASCADE;
