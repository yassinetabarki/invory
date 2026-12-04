<?php

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/*
|--------------------------------------------------------------------------
| The tv_links table (INV-27-a, AC-1, AC-7, AC-8)
|--------------------------------------------------------------------------
|
| One row per workshop: the encrypted token, its unique SHA-256, the look, who made and switched it off, and a version. The table is
| new: no backfill, every existing installation starts with no link. PostgreSQL checks the version and the three look values.
*/

/** A workshop nothing else points at: no users and no colours, so only tv_links can block its deletion. */
function tvLinkWorkshop(): int
{
    return DB::table('workshops')->insertGetId(['created_at' => now(), 'updated_at' => now()]);
}

/** One raw tv_links row, with a fresh token hash unless one is given. */
function insertTvLink(int $workshopId, array $overrides = []): int
{
    return DB::table('tv_links')->insertGetId([
        'workshop_id' => $workshopId,
        'token' => 'ciphertext',
        'token_hash' => hash('sha256', Str::random(64)),
        'look' => 'light',
        'issued_at' => now(),
        'version' => 1,
        'created_at' => now(),
        'updated_at' => now(),
        ...$overrides,
    ]);
}

it('creates one link per workshop with its columns, unique indexes and foreign keys, and round-trips the migration (AC-1, AC-7)', function () {
    $column = fn (string $name): array => collect(Schema::getColumns('tv_links'))->firstWhere('name', $name);
    $foreignKey = fn (string $column): array => collect(Schema::getForeignKeys('tv_links'))
        ->first(fn (array $key): bool => $key['columns'] === [$column]);

    expect(Schema::hasTable('tv_links'))->toBeTrue()
        ->and($column('workshop_id')['nullable'])->toBeFalse()
        ->and($column('token')['nullable'])->toBeFalse()
        ->and($column('token_hash')['nullable'])->toBeFalse()
        ->and($column('look')['nullable'])->toBeFalse()
        ->and($column('issued_at')['nullable'])->toBeFalse()
        ->and($column('created_by')['nullable'])->toBeTrue()
        ->and($column('revoked_at')['nullable'])->toBeTrue()
        ->and($column('revoked_by')['nullable'])->toBeTrue()
        ->and($column('version')['nullable'])->toBeFalse()
        ->and(trim((string) $column('version')['default'], "'"))->toBe('1')
        ->and(Schema::hasIndex('tv_links', ['workshop_id'], 'unique'))->toBeTrue()
        ->and(Schema::hasIndex('tv_links', ['token_hash'], 'unique'))->toBeTrue()
        ->and($foreignKey('workshop_id')['foreign_table'])->toBe('workshops')
        ->and($foreignKey('workshop_id')['on_delete'])->toBe('restrict')
        ->and($foreignKey('created_by')['foreign_table'])->toBe('users')
        ->and($foreignKey('created_by')['on_delete'])->toBe('set null')
        ->and($foreignKey('revoked_by')['foreign_table'])->toBe('users')
        ->and($foreignKey('revoked_by')['on_delete'])->toBe('set null');

    if (DB::getDriverName() === 'pgsql') {
        expect($column('token')['type'])->toBe('text')
            ->and($column('token_hash')['type'])->toBe('character varying(64)')
            ->and($column('look')['type'])->toBe('character varying(16)')
            ->and($column('issued_at')['type'])->toBe('timestamp(0) without time zone')
            ->and($column('version')['type'])->toBe('integer');
    } else {
        expect($column('token')['type'])->toBe('text')
            ->and($column('token_hash')['type'])->toBe('varchar')
            ->and($column('look')['type'])->toBe('varchar')
            ->and($column('issued_at')['type'])->toBe('datetime')
            ->and($column('version')['type'])->toBe('integer');
    }

    tvLinksMigration()->down();

    expect(Schema::hasTable('tv_links'))->toBeFalse();

    tvLinksMigration()->up();

    expect(Schema::hasTable('tv_links'))->toBeTrue();
});

it('refuses a second link for a workshop and a shared token hash (AC-1)', function () {
    $workshop = tvLinkWorkshop();
    $hash = hash('sha256', Str::random(64));

    insertTvLink($workshop, ['token_hash' => $hash]);

    // A savepoint, so the refused insert doesn't abort the surrounding transaction on PostgreSQL.
    expect(fn () => DB::transaction(fn () => insertTvLink($workshop)))->toThrow(QueryException::class);

    $other = tvLinkWorkshop();

    expect(fn () => DB::transaction(fn () => insertTvLink($other, ['token_hash' => $hash])))->toThrow(QueryException::class)
        ->and(DB::table('tv_links')->count())->toBe(1);
});

it('keeps a workshop that owns a link from being deleted (AC-1)', function () {
    $workshop = tvLinkWorkshop();
    $link = insertTvLink($workshop);

    expect(fn () => DB::transaction(fn () => DB::table('workshops')->where('id', $workshop)->delete()))
        ->toThrow(QueryException::class)
        ->and(DB::table('workshops')->where('id', $workshop)->exists())->toBeTrue();

    // With the link gone, the same workshop deletes: tv_links was the only thing holding it.
    DB::table('tv_links')->where('id', $link)->delete();
    DB::table('workshops')->where('id', $workshop)->delete();

    expect(DB::table('workshops')->where('id', $workshop)->exists())->toBeFalse();
});

it('refuses a version below 1 and a look outside the three on PostgreSQL (AC-7, AC-8)', function (array $overrides) {
    if (DB::getDriverName() !== 'pgsql') {
        $this->markTestSkipped('The tv_links CHECKs are PostgreSQL-only.');
    }

    $workshop = tvLinkWorkshop();

    expect(fn () => DB::transaction(fn () => insertTvLink($workshop, $overrides)))->toThrow(QueryException::class)
        ->and(DB::table('tv_links')->count())->toBe(0);
})->with([
    'version 0' => [['version' => 0]],
    'unknown look' => [['look' => 'neon']],
]);
