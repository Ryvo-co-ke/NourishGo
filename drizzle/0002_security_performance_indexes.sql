CREATE INDEX "vendors_status_idx" ON "vendors" USING btree ("status");--> statement-breakpoint
CREATE INDEX "vendors_location_idx" ON "vendors" USING btree ("city","neighborhood");--> statement-breakpoint
CREATE INDEX "listing_flags_status_idx" ON "listing_flags" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "listing_flags_listing_idx" ON "listing_flags" USING btree ("listing_id");--> statement-breakpoint
CREATE INDEX "food_listings_category_idx" ON "food_listings" USING btree ("category","status","pickup_end");--> statement-breakpoint
CREATE INDEX "food_listings_price_idx" ON "food_listings" USING btree ("rescue_price_cents");--> statement-breakpoint
CREATE INDEX "payments_status_idx" ON "payments" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "payments_reservation_idx" ON "payments" USING btree ("reservation_id");--> statement-breakpoint
CREATE INDEX "reservations_expiry_idx" ON "reservations" USING btree ("status","hold_expires_at");--> statement-breakpoint
CREATE INDEX "reservations_listing_idx" ON "reservations" USING btree ("listing_id");--> statement-breakpoint
CREATE INDEX "notifications_user_idx" ON "notifications" USING btree ("user_id","created_at");--> statement-breakpoint
ALTER TABLE "vendors" ADD CONSTRAINT "vendors_strikes_nonnegative" CHECK ("vendors"."strikes" >= 0);--> statement-breakpoint
ALTER TABLE "vendors" ADD CONSTRAINT "vendors_rating_range" CHECK ("vendors"."rating" >= 0 and "vendors"."rating" <= 5);--> statement-breakpoint
ALTER TABLE "food_listings" ADD CONSTRAINT "food_listings_prices_positive" CHECK ("food_listings"."original_price_cents" > 0 and "food_listings"."rescue_price_cents" > 0);--> statement-breakpoint
ALTER TABLE "food_listings" ADD CONSTRAINT "food_listings_rescue_below_original" CHECK ("food_listings"."rescue_price_cents" < "food_listings"."original_price_cents");--> statement-breakpoint
ALTER TABLE "food_listings" ADD CONSTRAINT "food_listings_quantities_valid" CHECK ("food_listings"."quantity_total" >= 0 and "food_listings"."quantity_available" >= 0 and "food_listings"."quantity_available" <= "food_listings"."quantity_total");--> statement-breakpoint
ALTER TABLE "food_listings" ADD CONSTRAINT "food_listings_pickup_window_valid" CHECK ("food_listings"."pickup_end" > "food_listings"."pickup_start");--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_positive" CHECK ("payments"."amount_cents" > 0);--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_quantity_positive" CHECK ("reservations"."quantity" > 0);--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_amounts_valid" CHECK ("reservations"."unit_price_cents" > 0 and "reservations"."original_unit_price_cents" > 0 and "reservations"."total_cents" > 0);