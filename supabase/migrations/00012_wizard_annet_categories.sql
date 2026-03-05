-- Add per-group "Annet" categories for the job wizard
-- These allow users to select "Other" within each category group

INSERT INTO categories (name, slug, description, icon, is_active, sort_order) VALUES
  ('Annet (Bad & Våtrom)', 'bad-vatrom-annet', 'Andre jobber innen bad og våtrom som ikke passer i de vanlige kategoriene.', '/icons/categories/annet.svg', true, 100),
  ('Annet (Kjøkken & Garderobe)', 'kjokken-garderobe-annet', 'Andre jobber innen kjøkken og garderobe som ikke passer i de vanlige kategoriene.', '/icons/categories/annet.svg', true, 101),
  ('Annet (Gulv & Overflater)', 'gulv-overflater-annet', 'Andre jobber innen gulv og overflater som ikke passer i de vanlige kategoriene.', '/icons/categories/annet.svg', true, 102),
  ('Annet (Tak & Fasade)', 'tak-fasade-annet', 'Andre jobber innen tak og fasade som ikke passer i de vanlige kategoriene.', '/icons/categories/annet.svg', true, 103),
  ('Annet (Hage & Utendørs)', 'hage-utendors-annet', 'Andre jobber innen hage og utendørs som ikke passer i de vanlige kategoriene.', '/icons/categories/annet.svg', true, 104),
  ('Annet (Elektro & Teknikk)', 'elektro-teknikk-annet', 'Andre jobber innen elektro og teknikk som ikke passer i de vanlige kategoriene.', '/icons/categories/annet.svg', true, 105),
  ('Annet (Rør & VVS)', 'ror-vvs-annet', 'Andre jobber innen rør og VVS som ikke passer i de vanlige kategoriene.', '/icons/categories/annet.svg', true, 106),
  ('Annet (Maling & Overflatebehandling)', 'maling-overflate-annet', 'Andre jobber innen maling og overflatebehandling som ikke passer i de vanlige kategoriene.', '/icons/categories/annet.svg', true, 107),
  ('Annet (Snekker & Bygg)', 'snekker-bygg-annet', 'Andre jobber innen snekker og bygg som ikke passer i de vanlige kategoriene.', '/icons/categories/annet.svg', true, 108)
ON CONFLICT (slug) DO NOTHING;
