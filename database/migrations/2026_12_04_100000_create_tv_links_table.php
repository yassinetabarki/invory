<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * INV-27-a (AC-1, AC-7, AC-8): the workshop's one private TV link.
 *
 * One row per workshop: `workshop_id` is unique, so a second row is refused by the database. `token` holds the secret encrypted
 * (reversible only with APP_KEY); `token_hash` is its SHA-256, unique and the only thing a lookup reads. `look` is the board's
 * Light/Dark/Follow, `issued_at` when the current link was made, `created_by`/`revoked_by` who, `revoked_at` null while active, and
 * `version` the lifecycle counter. A switched-off link keeps its row; a new link rotates it in place. There is no expiry column and
 * no backfill: every existing installation starts with no link.
 *
 * PostgreSQL only: `version >= 1` and the three look values are CHECKed. SQLite relies on the application rules.
 */
return new class extends Migration
{
    /** @var array<string, string> constraint => condition */
    private const CHECKS = [
        'tv_links_version_check' => 'version >= 1',
        'tv_links_look_check' => "look IN ('light', 'dark', 'follow')",
    ];

    public function up(): void
    {
        Schema::create('tv_links', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('workshop_id')->unique()->constrained('workshops')->restrictOnDelete();
            $table->text('token');
            $table->string('token_hash', 64)->unique();
            $table->string('look', 16);
            $table->timestamp('issued_at');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('revoked_at')->nullable();
            $table->foreignId('revoked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedInteger('version')->default(1);
            $table->timestamps();
        });

        if (DB::getDriverName() === 'pgsql') {
            foreach (self::CHECKS as $name => $condition) {
                DB::statement("ALTER TABLE tv_links ADD CONSTRAINT {$name} CHECK ({$condition})");
            }
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            foreach (array_keys(self::CHECKS) as $name) {
                DB::statement("ALTER TABLE tv_links DROP CONSTRAINT IF EXISTS {$name}");
            }
        }

        Schema::dropIfExists('tv_links');
    }
};
