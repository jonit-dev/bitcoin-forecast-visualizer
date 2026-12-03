ALTER TABLE spot_quotes ADD COLUMN candle TEXT CHECK (candle IS NULL OR json_valid(candle));
