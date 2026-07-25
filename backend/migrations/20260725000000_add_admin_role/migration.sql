-- AlterEnum
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'admin';

-- DropForeignKey
ALTER TABLE "student_profiles" DROP CONSTRAINT IF EXISTS "student_profiles_current_room_id_fkey";

-- DropForeignKey
ALTER TABLE "room_requests" DROP CONSTRAINT IF EXISTS "room_requests_student_id_fkey";

-- DropForeignKey
ALTER TABLE "room_requests" DROP CONSTRAINT IF EXISTS "room_requests_preferred_hostel_id_fkey";

-- DropForeignKey
ALTER TABLE "room_requests" DROP CONSTRAINT IF EXISTS "room_requests_preferred_room_id_fkey";

-- DropForeignKey
ALTER TABLE "room_requests" DROP CONSTRAINT IF EXISTS "room_requests_assigned_room_id_fkey";

-- DropForeignKey
ALTER TABLE "room_requests" DROP CONSTRAINT IF EXISTS "room_requests_processed_by_fkey";

-- DropForeignKey
ALTER TABLE "vacate_requests" DROP CONSTRAINT IF EXISTS "vacate_requests_student_id_fkey";

-- DropForeignKey
ALTER TABLE "vacate_requests" DROP CONSTRAINT IF EXISTS "vacate_requests_processed_by_fkey";

-- DropForeignKey
ALTER TABLE "outpasses" DROP CONSTRAINT IF EXISTS "outpasses_student_id_fkey";

-- DropForeignKey
ALTER TABLE "outpasses" DROP CONSTRAINT IF EXISTS "outpasses_approved_by_fkey";

-- DropForeignKey
ALTER TABLE "outpasses" DROP CONSTRAINT IF EXISTS "outpasses_verified_by_fkey";

-- AddForeignKey
ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_current_room_id_fkey" FOREIGN KEY ("current_room_id") REFERENCES "rooms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_requests" ADD CONSTRAINT "room_requests_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "student_profiles"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_requests" ADD CONSTRAINT "room_requests_preferred_hostel_id_fkey" FOREIGN KEY ("preferred_hostel_id") REFERENCES "hostels"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_requests" ADD CONSTRAINT "room_requests_preferred_room_id_fkey" FOREIGN KEY ("preferred_room_id") REFERENCES "rooms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_requests" ADD CONSTRAINT "room_requests_assigned_room_id_fkey" FOREIGN KEY ("assigned_room_id") REFERENCES "rooms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_requests" ADD CONSTRAINT "room_requests_processed_by_fkey" FOREIGN KEY ("processed_by") REFERENCES "warden_profiles"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vacate_requests" ADD CONSTRAINT "vacate_requests_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "student_profiles"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vacate_requests" ADD CONSTRAINT "vacate_requests_processed_by_fkey" FOREIGN KEY ("processed_by") REFERENCES "warden_profiles"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outpasses" ADD CONSTRAINT "outpasses_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "student_profiles"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outpasses" ADD CONSTRAINT "outpasses_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "warden_profiles"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outpasses" ADD CONSTRAINT "outpasses_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
