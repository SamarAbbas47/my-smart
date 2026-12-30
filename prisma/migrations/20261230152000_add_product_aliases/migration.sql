CREATE TABLE "product_aliases" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "product_id" UUID NOT NULL,
  "alias" TEXT NOT NULL,
  "language" TEXT NOT NULL,

  CONSTRAINT "product_aliases_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "product_aliases_product_id_alias_language_key"
  ON "product_aliases"("product_id", "alias", "language");

CREATE INDEX "product_aliases_alias_idx"
  ON "product_aliases"("alias");

ALTER TABLE "product_aliases"
  ADD CONSTRAINT "product_aliases_product_id_fkey"
  FOREIGN KEY ("product_id") REFERENCES "products"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
