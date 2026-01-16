-- Fix existing orders with items but $0 totals
UPDATE fnb_orders o
SET 
  subtotal = (
    SELECT COALESCE(SUM(oi.line_total), 0)
    FROM fnb_order_items oi
    WHERE oi.order_id = o.id AND oi.status = 'active'
  ),
  tax = (
    SELECT COALESCE(SUM(oi.line_total), 0) * 0.08
    FROM fnb_order_items oi
    JOIN fnb_menu_items mi ON oi.menu_item_id = mi.id
    WHERE oi.order_id = o.id AND oi.status = 'active' AND mi.taxable = TRUE
  ),
  total = (
    SELECT COALESCE(SUM(oi.line_total), 0) + (
      SELECT COALESCE(SUM(oi.line_total), 0) * 0.08
      FROM fnb_order_items oi2
      JOIN fnb_menu_items mi2 ON oi2.menu_item_id = mi2.id
      WHERE oi2.order_id = o.id AND oi2.status = 'active' AND mi2.taxable = TRUE
    )
    FROM fnb_order_items oi
    WHERE oi.order_id = o.id AND oi.status = 'active'
  )
WHERE o.status = 'open';

SELECT 'Orders fixed!' as message;
