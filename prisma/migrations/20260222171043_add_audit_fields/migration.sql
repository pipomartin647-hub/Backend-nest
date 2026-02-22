-- AlterTable
ALTER TABLE "Contact" ADD COLUMN     "createdBy" INTEGER,
ADD COLUMN     "createdIp" TEXT,
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "updatedBy" INTEGER,
ADD COLUMN     "updatedIp" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "createdIp" TEXT,
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "updatedIp" TEXT;

-- AddForeignKey
ALTER TABLE "Contact" ADD CONSTRAINT "Contact_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
