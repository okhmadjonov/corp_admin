import { Badge } from "@/components/Badge/Badge";
import type { OrderStatus, PurchaseSource } from "@/types/domain";
import { ORDER_STATUS, PURCHASE_SOURCE } from "./status";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = ORDER_STATUS[status];
  return (
    <Badge tone={s.tone} dot>
      {s.label}
    </Badge>
  );
}

export function PurchaseSourceBadge({ source }: { source: PurchaseSource }) {
  const s = PURCHASE_SOURCE[source];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}
