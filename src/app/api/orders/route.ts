import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: "file:./solar-crm.db" });
const prisma = new PrismaClient({ adapter });

export async function GET() {
  try {
    const orders = await prisma.productOrder.findMany({
      include: { product: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("Order list error:", error);
    return NextResponse.json({ error: "Failed to list orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const required = [
      "productId",
      "quantity",
      "customerName",
      "customerEmail",
      "customerPhone",
      "shippingAddress",
      "state",
      "zipCode",
    ];
    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 },
        );
      }
    }

    const quantity = Number(body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return NextResponse.json({ error: "Quantity must be a positive whole number" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: body.productId },
    });
    if (!product || !product.active) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    if (product.stock < quantity) {
      return NextResponse.json({ error: "Insufficient product stock" }, { status: 409 });
    }

    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const totalAmount = product.price * quantity;

    const order = await prisma.$transaction(async (transaction) => {
      const created = await transaction.productOrder.create({
        data: {
          orderNumber,
          productId: product.id,
          quantity,
          unitPrice: product.price,
          totalAmount,
          customerName: body.customerName,
          customerEmail: body.customerEmail,
          customerPhone: body.customerPhone,
          shippingAddress: body.shippingAddress,
          state: body.state,
          zipCode: body.zipCode,
          notes: body.notes || null,
          status: "pending",
        },
        include: { product: true },
      });
      await transaction.product.update({
        where: { id: product.id },
        data: { stock: product.stock - quantity },
      });
      return created;
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
