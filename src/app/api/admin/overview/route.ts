import { NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: "file:./solar-crm.db" });
const prisma = new PrismaClient({ adapter });

export async function GET() {
  try {
    const [
      leadCount,
      hotLeadCount,
      proposalCount,
      activityCount,
      leads,
      proposals,
      activities,
      utilities,
      territories,
      financing,
      incentives,
      ahjs,
    ] = await Promise.all([
      prisma.lead.count(),
      prisma.lead.count({ where: { score: "hot" } }),
      prisma.proposal.count(),
      prisma.leadActivity.count(),
      prisma.lead.findMany({
        include: { territory: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.proposal.findMany({
        include: { lead: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.leadActivity.findMany({
        include: { lead: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.utility.findMany({ orderBy: { name: "asc" } }),
      prisma.territory.findMany({ orderBy: { name: "asc" } }),
      prisma.financingProgram.findMany({ orderBy: { lenderName: "asc" } }),
      prisma.incentive.findMany({ orderBy: { name: "asc" } }),
      prisma.aHJ.findMany({ orderBy: { countyName: "asc" } }),
    ]);

    return NextResponse.json({
      counts: {
        leads: leadCount,
        hotLeads: hotLeadCount,
        proposals: proposalCount,
        activities: activityCount,
      },
      leads: leads.map((lead) => ({
        id: lead.id,
        name: `${lead.firstName} ${lead.lastName}`,
        email: lead.email,
        phone: lead.phone,
        score: lead.score,
        status: lead.status,
        monthlyBill: lead.monthlyElectricBill,
        territory: lead.territory?.name ?? null,
        nextAction: lead.nextAction,
        createdAt: lead.createdAt,
      })),
      proposals: proposals.map((proposal) => ({
        id: proposal.id,
        proposalNumber: proposal.proposalNumber,
        systemSizeKw: proposal.systemSizeKw,
        cashPrice: proposal.cashPrice,
        status: proposal.status,
        lead: {
          name: `${proposal.lead.firstName} ${proposal.lead.lastName}`,
        },
      })),
      activities: activities.map((activity) => ({
        id: activity.id,
        type: activity.type,
        notes: activity.notes,
        createdAt: activity.createdAt,
        lead: {
          name: `${activity.lead.firstName} ${activity.lead.lastName}`,
        },
      })),
      utilities,
      territories,
      financing,
      incentives,
      ahjs,
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    return NextResponse.json(
      { error: "Failed to load admin overview" },
      { status: 500 },
    );
  }
}
