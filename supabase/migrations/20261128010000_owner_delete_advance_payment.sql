-- Owner-only soft deletion for Without Bill / advance payments.
-- Keep the original payment and allocation rows for audit; exclude the voided
-- payment from bill balances and all active collection calculations.
CREATE TABLE IF NOT EXISTS public.advance_payment_void_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  amount numeric(12,2) NOT NULL,
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE RESTRICT,
  allocations jsonb NOT NULL DEFAULT '[]'::jsonb,
  reason text NOT NULL,
  voided_by uuid NOT NULL REFERENCES auth.users(id),
  voided_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.advance_payment_void_history ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.advance_payment_void_history TO authenticated;
DROP POLICY IF EXISTS "owner reads advance payment void history" ON public.advance_payment_void_history;
CREATE POLICY "owner reads advance payment void history"
  ON public.advance_payment_void_history FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'owner'::public.app_role));

CREATE OR REPLACE FUNCTION public.owner_delete_advance_payment(_payment_id uuid, _reason text DEFAULT 'Owner deleted advance payment')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_payment public.payments%ROWTYPE;
  v_allocations jsonb;
  v_bill_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'owner'::public.app_role) THEN
    RAISE EXCEPTION 'Only the owner can delete an advance payment';
  END IF;
  IF _payment_id IS NULL THEN RAISE EXCEPTION 'Payment is required'; END IF;

  SELECT * INTO v_payment
  FROM public.payments
  WHERE id = _payment_id
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;
  IF v_payment.bill_id IS NOT NULL THEN
    RAISE EXCEPTION 'Only Without Bill / advance payments can be deleted here';
  END IF;
  IF v_payment.is_void THEN RAISE EXCEPTION 'This payment is already deleted'; END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'allocation_id', pa.id, 'bill_id', pa.bill_id, 'amount', pa.amount
  )), '[]'::jsonb)
  INTO v_allocations
  FROM public.payment_allocations pa
  WHERE pa.payment_id = _payment_id;

  INSERT INTO public.advance_payment_void_history
    (payment_id, amount, shop_id, allocations, reason, voided_by)
  VALUES
    (_payment_id, v_payment.amount, v_payment.shop_id, v_allocations,
     COALESCE(NULLIF(btrim(_reason), ''), 'Owner deleted advance payment'), auth.uid());

  UPDATE public.payments SET is_void = true WHERE id = _payment_id;

  -- Recalculate every affected bill from active direct payments plus active
  -- advance-payment allocations. Keep allocation rows as historical evidence.
  FOR v_bill_id IN
    SELECT DISTINCT pa.bill_id
    FROM public.payment_allocations pa
    WHERE pa.payment_id = _payment_id
  LOOP
    PERFORM set_config('app.recalc', 'on', true);
    UPDATE public.bills b
    SET paid_amount =
      COALESCE((SELECT SUM(p.amount) FROM public.payments p
                WHERE p.bill_id = v_bill_id AND NOT p.is_void), 0)
      + COALESCE((SELECT SUM(pa.amount)
                  FROM public.payment_allocations pa
                  JOIN public.payments p ON p.id = pa.payment_id
                  WHERE pa.bill_id = v_bill_id AND NOT p.is_void), 0)
    WHERE b.id = v_bill_id;
    PERFORM set_config('app.recalc', 'off', true);
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_delete_advance_payment(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_delete_advance_payment(uuid, text) TO authenticated;
