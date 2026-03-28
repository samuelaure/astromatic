-- =============================================================================
-- Astromatic — PostgreSQL Schema
-- Migración desde Airtable (Make.com era): hooks + content_items
-- =============================================================================

-- Extension for UUID generation (available in PG 13+)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- hooks
-- Equivalente a la tabla "Hooks" de Airtable (tblqzHXRROOdTKJCH).
-- Almacena ideas/conceptos de contenido (hooks) pendientes de procesar.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hooks (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  text       TEXT        NOT NULL,
  status     TEXT        NOT NULL DEFAULT 'approved'
               CHECK (status IN ('approved', 'processed')),
  template   TEXT        NOT NULL
               CHECK (template IN ('asfa-t1', 'asfa-t2', 'mafa-t1', 'mafa-t2')),
  account    TEXT        NOT NULL
               CHECK (account IN ('@AstrologiaFamiliar', '@ManualFamiliar')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índice para la query principal del content-engine:
-- buscar el hook más antiguo Approved por account
CREATE INDEX IF NOT EXISTS idx_hooks_account_status
  ON hooks (account, status, created_at ASC);

-- -----------------------------------------------------------------------------
-- content_items
-- Equivalente a las 4 tablas de contenido de Airtable:
--   ASFA-T1 (tblC7lVTkY0ftzNoS), ASFA-T2 (tblkTYpwfm3aLzKER),
--   MAFA-T1 (tbl5Pry2tfD6ducvM), MAFA-T2 (tblWyzOMj8VeCD1Qi)
--
-- Una sola tabla con columnas opcionales discriminadas por `template`:
--   T1 → text_1_hook, text_2_problem, text_3_solution, text_4_action, caption
--   T2 → text_1_hook, text_2_message, caption
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS content_items (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  hook_id           UUID        NOT NULL REFERENCES hooks(id) ON DELETE RESTRICT,
  template          TEXT        NOT NULL
                      CHECK (template IN ('asfa-t1', 'asfa-t2', 'mafa-t1', 'mafa-t2')),

  -- T1 fields (4-text reel: Hook / Problem / Solution / CTA)
  text_1_hook       TEXT,
  text_2_problem    TEXT,
  text_3_solution   TEXT,
  text_4_action     TEXT,

  -- T2 fields (2-text reel: Hook / Message)
  -- text_1_hook is shared with T1
  text_2_message    TEXT,

  -- Shared
  caption           TEXT        NOT NULL,

  status            TEXT        NOT NULL DEFAULT 'approved'
                      CHECK (status IN ('approved', 'processed')),

  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índice principal: el engine busca el item más antiguo Approved por template
CREATE INDEX IF NOT EXISTS idx_content_items_template_status
  ON content_items (template, status, created_at ASC);

-- -----------------------------------------------------------------------------
-- Trigger: auto-update de updated_at
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS hooks_set_updated_at ON hooks;
CREATE TRIGGER hooks_set_updated_at
  BEFORE UPDATE ON hooks
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS content_items_set_updated_at ON content_items;
CREATE TRIGGER content_items_set_updated_at
  BEFORE UPDATE ON content_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
