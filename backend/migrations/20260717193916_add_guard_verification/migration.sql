-- AlterTable
ALTER TABLE "outpasses" ADD COLUMN     "guard_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "verified_at" TIMESTAMP(3),
ADD COLUMN     "verified_by" INTEGER;

-- AlterTable
ALTER TABLE "room_requests" ADD COLUMN     "preferred_room" TEXT;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "phone" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "outpasses" ADD CONSTRAINT "outpasses_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
