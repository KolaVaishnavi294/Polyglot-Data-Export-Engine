#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL

CREATE TABLE IF NOT EXISTS records (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    name VARCHAR(255) NOT NULL,
    value DECIMAL(18,4) NOT NULL,
    metadata JSONB NOT NULL
);

DO \$\$
BEGIN

    IF (SELECT COUNT(*) FROM records) < 10000000 THEN

        INSERT INTO records (name, value, metadata)

        SELECT
            'User_' || gs,

            ROUND((random() * 100000)::numeric, 4),

            jsonb_build_object(
                'category', 'electronics',
                'tags', jsonb_build_array('premium', 'sale'),
                'details', jsonb_build_object(
                    'city', 'Mumbai',
                    'country', 'India'
                )
            )

        FROM generate_series(1, 10000000) gs;

    END IF;

END \$\$;

EOSQL