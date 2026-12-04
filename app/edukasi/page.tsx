import { prisma } from "@/lib/prisma";
import { getCurrentUserBK } from "@/lib/auth";
import EdukasiView from "@/components/EdukasiView";

export const dynamic = "force-dynamic";

export default async function EdukasiPage() {
  const [educationItems, userBK] = await Promise.all([
    prisma.educationItem.findMany({
      where: { isPublished: true },
      orderBy: { id: "asc" },
    }),
    getCurrentUserBK(),
  ]);

  return (
    <EdukasiView
      initialItems={educationItems}
      isBK={Boolean(userBK && userBK.role === "koordinator_bk")}
    />
  );
}
