"""enable row level security on public tables

Supabase exposes every table in the `public` schema through its Data API
(PostgREST) to the `anon` and `authenticated` roles, which by default hold
full read/write grants. With RLS enabled and no policies, those roles can
no longer read or modify any rows.

The FastAPI backend is unaffected: it connects as `postgres`, which owns
these tables and has BYPASSRLS.

Idempotent: ENABLE ROW LEVEL SECURITY is a no-op on tables that already
have it, so this is safe to run against a database where it was applied
by hand first.

Revision ID: d4e5f6a7b8c9
Revises: c3d4e5f6a7b8
Create Date: 2026-12-11 15:00:00.000000

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = 'd4e5f6a7b8c9'
down_revision: Union[str, None] = 'c3d4e5f6a7b8'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

TABLES = ('project_data', 'experience_data', 'resume', 'photography', 'alembic_version')


def upgrade() -> None:
    """Upgrade schema."""
    for table in TABLES:
        op.execute(f'ALTER TABLE IF EXISTS public.{table} ENABLE ROW LEVEL SECURITY')


def downgrade() -> None:
    """Downgrade schema."""
    for table in TABLES:
        op.execute(f'ALTER TABLE IF EXISTS public.{table} DISABLE ROW LEVEL SECURITY')
